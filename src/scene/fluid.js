import * as THREE from 'three'
import { FullscreenPass, DoubleTarget } from './gpu'

// Fluido em GPU (estilo Pavel Dobryakov) que guarda o rastro do cursor.
const baseVertex = /* glsl */ `
  uniform vec2 texelSize;
  varying vec2 vUv, vL, vR, vT, vB;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const header = /* glsl */ `
  precision highp float;
  varying vec2 vUv, vL, vR, vT, vB;
`

const shaders = {
  splat: `
    uniform sampler2D uTarget;
    uniform float aspectRatio, radius;
    uniform vec3 color;
    uniform vec2 pointA, pointB;
    float segDist(vec2 p, vec2 a, vec2 b) {
      vec2 pa = p - a, ba = b - a;
      float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0.0, 1.0);
      return length(pa - ba * h);
    }
    void main() {
      vec2 asp = vec2(aspectRatio, 1.0);
      float d = segDist(vUv * asp, pointA * asp, pointB * asp);
      vec3 base = texture2D(uTarget, vUv).xyz;
      gl_FragColor = vec4(base + exp(-d * d / radius) * color, 1.0);
    }`,
  curl: `
    uniform sampler2D uVelocity;
    void main() {
      float L = texture2D(uVelocity, vL).y;
      float R = texture2D(uVelocity, vR).y;
      float T = texture2D(uVelocity, vT).x;
      float B = texture2D(uVelocity, vB).x;
      gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
    }`,
  vorticity: `
    uniform sampler2D uVelocity, uCurl;
    uniform float curl, dt;
    void main() {
      float L = texture2D(uCurl, vL).x;
      float R = texture2D(uCurl, vR).x;
      float T = texture2D(uCurl, vT).x;
      float B = texture2D(uCurl, vB).x;
      float C = texture2D(uCurl, vUv).x;
      vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
      force /= length(force) + 0.0001;
      force *= curl * C;
      force.y *= -1.0;
      vec2 vel = texture2D(uVelocity, vUv).xy + force * dt;
      gl_FragColor = vec4(clamp(vel, -1000.0, 1000.0), 0.0, 1.0);
    }`,
  divergence: `
    uniform sampler2D uVelocity;
    void main() {
      float L = texture2D(uVelocity, vL).x;
      float R = texture2D(uVelocity, vR).x;
      float T = texture2D(uVelocity, vT).y;
      float B = texture2D(uVelocity, vB).y;
      vec2 C = texture2D(uVelocity, vUv).xy;
      if (vL.x < 0.0) L = -C.x;
      if (vR.x > 1.0) R = -C.x;
      if (vT.y > 1.0) T = -C.y;
      if (vB.y < 0.0) B = -C.y;
      gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
    }`,
  clear: `
    uniform sampler2D uTexture;
    uniform float value;
    void main() { gl_FragColor = value * texture2D(uTexture, vUv); }`,
  pressure: `
    uniform sampler2D uPressure, uDivergence;
    void main() {
      float L = texture2D(uPressure, vL).x;
      float R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x;
      float B = texture2D(uPressure, vB).x;
      float div = texture2D(uDivergence, vUv).x;
      gl_FragColor = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
    }`,
  gradient: `
    uniform sampler2D uPressure, uVelocity;
    void main() {
      float L = texture2D(uPressure, vL).x;
      float R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x;
      float B = texture2D(uPressure, vB).x;
      vec2 vel = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
      gl_FragColor = vec4(vel, 0.0, 1.0);
    }`,
  advection: `
    uniform sampler2D uVelocity, uSource;
    uniform vec2 velTexel;
    uniform float dt, dissipation;
    void main() {
      vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * velTexel;
      gl_FragColor = vec4(dissipation * texture2D(uSource, coord).rgb, 1.0);
    }`,
}

const CONFIG = {
  simRes: 256,
  dyeRes: 512,
  velocityDissipation: 0.98,
  densityDissipation: 0.97,
  pressureDissipation: 0.95,
  pressureIterations: 5,
  curl: 30,
  dt: 1 / 60,
}

function pass(name, uniforms) {
  return new FullscreenPass(
    new THREE.ShaderMaterial({
      vertexShader: baseVertex,
      fragmentShader: header + shaders[name],
      uniforms: { texelSize: { value: new THREE.Vector2() }, ...uniforms },
      depthTest: false,
      depthWrite: false,
    }),
  )
}

export class Fluid {
  constructor(renderer) {
    this.renderer = renderer
    const opts = { type: THREE.HalfFloatType, filter: THREE.LinearFilter }
    const s = CONFIG.simRes
    const d = CONFIG.dyeRes
    this.velocity = new DoubleTarget(s, s, opts)
    this.density = new DoubleTarget(d, d, opts)
    this.pressure = new DoubleTarget(s, s, opts)
    this.curlRT = new DoubleTarget(s, s, opts).read
    this.divergenceRT = new DoubleTarget(s, s, opts).read
    this.simTexel = new THREE.Vector2(1 / s, 1 / s)
    this.dyeTexel = new THREE.Vector2(1 / d, 1 / d)

    const u = (v) => ({ value: v })
    this.passes = {
      splat: pass('splat', {
        uTarget: u(null), aspectRatio: u(1), radius: u(0.01),
        color: u(new THREE.Vector3()), pointA: u(new THREE.Vector2()), pointB: u(new THREE.Vector2()),
      }),
      curl: pass('curl', { uVelocity: u(null) }),
      vorticity: pass('vorticity', { uVelocity: u(null), uCurl: u(null), curl: u(CONFIG.curl), dt: u(CONFIG.dt) }),
      divergence: pass('divergence', { uVelocity: u(null) }),
      clear: pass('clear', { uTexture: u(null), value: u(CONFIG.pressureDissipation) }),
      pressure: pass('pressure', { uPressure: u(null), uDivergence: u(null) }),
      gradient: pass('gradient', { uPressure: u(null), uVelocity: u(null) }),
      advection: pass('advection', {
        uVelocity: u(null), uSource: u(null), velTexel: u(this.simTexel), dt: u(CONFIG.dt), dissipation: u(1),
      }),
    }
  }

  get velocityTexture() {
    return this.velocity.read.texture
  }
  get densityTexture() {
    return this.density.read.texture
  }

  // a, b em UV (0..1); radius em "px de spec" (0..60), convertido para UV.
  splat(a, b, dx, dy, radius, aspect) {
    const p = this.passes.splat
    const un = p.material.uniforms
    const r = radius / 200
    un.radius.value = Math.max(r * r * 0.25, 1e-6)
    un.aspectRatio.value = aspect
    un.pointA.value.copy(a)
    un.pointB.value.copy(b)

    un.texelSize.value.copy(this.simTexel)
    un.uTarget.value = this.velocity.read.texture
    un.color.value.set(dx, dy, 1)
    p.render(this.renderer, this.velocity.write)
    this.velocity.swap()

    un.texelSize.value.copy(this.dyeTexel)
    un.uTarget.value = this.density.read.texture
    un.color.value.set(1, 1, 1)
    p.render(this.renderer, this.density.write)
    this.density.swap()
  }

  step() {
    const { curl, vorticity, divergence, clear, pressure, gradient, advection } = this.passes
    const r = this.renderer
    for (const p of Object.values(this.passes)) p.material.uniforms.texelSize.value.copy(this.simTexel)

    curl.material.uniforms.uVelocity.value = this.velocity.read.texture
    curl.render(r, this.curlRT)

    vorticity.material.uniforms.uVelocity.value = this.velocity.read.texture
    vorticity.material.uniforms.uCurl.value = this.curlRT.texture
    vorticity.render(r, this.velocity.write)
    this.velocity.swap()

    divergence.material.uniforms.uVelocity.value = this.velocity.read.texture
    divergence.render(r, this.divergenceRT)

    clear.material.uniforms.uTexture.value = this.pressure.read.texture
    clear.render(r, this.pressure.write)
    this.pressure.swap()

    pressure.material.uniforms.uDivergence.value = this.divergenceRT.texture
    for (let i = 0; i < CONFIG.pressureIterations; i++) {
      pressure.material.uniforms.uPressure.value = this.pressure.read.texture
      pressure.render(r, this.pressure.write)
      this.pressure.swap()
    }

    gradient.material.uniforms.uPressure.value = this.pressure.read.texture
    gradient.material.uniforms.uVelocity.value = this.velocity.read.texture
    gradient.render(r, this.velocity.write)
    this.velocity.swap()

    const au = advection.material.uniforms
    au.uVelocity.value = this.velocity.read.texture
    au.uSource.value = this.velocity.read.texture
    au.dissipation.value = CONFIG.velocityDissipation
    advection.render(r, this.velocity.write)
    this.velocity.swap()

    au.texelSize.value.copy(this.dyeTexel)
    au.uVelocity.value = this.velocity.read.texture
    au.uSource.value = this.density.read.texture
    au.dissipation.value = CONFIG.densityDissipation
    advection.render(r, this.density.write)
    this.density.swap()
  }

  dispose() {
    this.velocity.dispose()
    this.density.dispose()
    this.pressure.dispose()
    this.curlRT.dispose()
    this.divergenceRT.dispose()
    for (const p of Object.values(this.passes)) p.dispose()
  }
}
