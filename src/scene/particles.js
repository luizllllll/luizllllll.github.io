import * as THREE from 'three'
import { FullscreenPass, DoubleTarget } from './gpu'
import { Fluid } from './fluid'

const ACCENT = new THREE.Color('#c8ff01')
const LAVENDER = new THREE.Color('#eee6ff')
const BG = 0x0a0a0c

const curlGLSL = /* glsl */ `
  vec3 potential(vec3 p) {
    return vec3(
      sin(p.y * 2.1 + 1.3) + sin(p.z * 3.7 + 0.4) * 0.5 + sin((p.y + p.z) * 5.3) * 0.25,
      sin(p.z * 1.9 + 2.1) + sin(p.x * 3.3 + 1.7) * 0.5 + sin((p.z + p.x) * 4.9) * 0.25,
      sin(p.x * 2.3 + 0.7) + sin(p.y * 3.1 + 2.9) * 0.5 + sin((p.x + p.y) * 5.1) * 0.25
    );
  }
  vec3 curlNoise(vec3 p) {
    const float e = 0.01;
    vec3 dx = vec3(e, 0, 0), dy = vec3(0, e, 0), dz = vec3(0, 0, e);
    vec3 px0 = potential(p - dx), px1 = potential(p + dx);
    vec3 py0 = potential(p - dy), py1 = potential(p + dy);
    vec3 pz0 = potential(p - dz), pz1 = potential(p + dz);
    vec3 c = vec3(
      (py1.z - py0.z) - (pz1.y - pz0.y),
      (pz1.x - pz0.x) - (px1.z - px0.z),
      (px1.y - px0.y) - (py1.x - py0.x)
    );
    return normalize(c + 1e-6);
  }
`

// Cada partícula volta para o seu ponto no busto; o fluido do cursor as empurra.
// Saída: xyz = posição, w = luz daquele ponto (calculada em bust.js).
const simFragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uPos, uOrigin, uVel, uDen;
  uniform float time, HZ, pull;
  uniform mat4 projMat, modelMat;
  uniform mat3 camRot, invRot;
  varying vec2 vUv;
  ${curlGLSL}
  void main() {
    vec3 pos = texture2D(uPos, vUv).xyz;
    vec4 origin = texture2D(uOrigin, vUv);

    pos += curlNoise(pos * 3.0 + time * 0.15) * 0.00035 * HZ; // tremulado vivo
    pos += (origin.xyz - pos) * (1.0 - pow(1.0 - pull, HZ));   // volta ao busto (independe do fps)

    vec4 clip = projMat * modelMat * vec4(pos, 1.0);
    vec2 suv = clip.xy / clip.w * 0.5 + 0.5;
    if (all(greaterThan(suv, vec2(0.0))) && all(lessThan(suv, vec2(1.0)))) {
      vec3 flow = invRot * (camRot * vec3(texture2D(uVel, suv).xy, 0.0));
      float den = min(texture2D(uDen, suv).r, 2.0);
      vec3 push = flow * 0.00007 * den + vec3(0.0, 0.0, 0.00015) * den; // arrasta e "estoura" para fora
      float len = length(push);
      pos += push * min(1.0, 0.014 / max(len, 1e-6)) * HZ;
    }
    gl_FragColor = vec4(pos, origin.w);
  }
`

const simVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const pointsVertex = /* glsl */ `
  uniform sampler2D uPos;
  uniform float uDPR, uSize;
  attribute vec4 random;
  varying vec4 vRandom;
  varying float vLight, vY;
  varying vec3 vP;
  void main() {
    vec4 data = texture2D(uPos, position.xy);
    vLight = data.w;
    vY = data.y;
    vP = data.xyz;
    vRandom = random;
    vec4 mv = modelViewMatrix * vec4(data.xyz, 1.0);
    gl_PointSize = uSize * uDPR * mix(0.85, 1.15, random.z) * (6.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`

const pointsFragment = /* glsl */ `
  uniform float time, uGain;
  uniform vec3 uAccent, uTop;
  varying vec4 vRandom;
  varying float vLight, vY;
  varying vec3 vP;
  float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float vnoise(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  void main() {
    // textura de escaneamento: padrão de "vermes" (ruído com distorção) usado como meio-tom.
    // Onde a luz é forte, quase todos os pontos aparecem; na sombra, só os "vermes".
    // "labirinto" do escaneamento: traços curtos alinhados à grade, ora na horizontal, ora na vertical
    vec3 q = floor(vP * 260.0) + 0.5;
    float dir = step(0.5, vnoise(vP * 14.0 + 3.7));
    vec3 stretch = mix(vec3(0.12, 0.5, 0.3), vec3(0.5, 0.12, 0.3), dir);
    float worm = abs(vnoise(q * stretch) - 0.5) * 2.0;  // 0 nas "linhas", 1 entre elas
    float lit = clamp(0.1 + 0.95 * vLight, 0.0, 1.0);
    lit = max(lit, 0.85 * smoothstep(0.1, -0.1, vY)); // base dos ombros sempre clara (brilho amarelo)
    if (worm > 0.24 + 0.8 * lit) discard; // luz = quase cheio; sombra = só os traços
    // lavanda quase branco no rosto, amarelo-limão nos ombros
    vec3 low = vec3(0.98, 0.96, 0.74); // creme dos ombros
    vec3 tint = mix(uTop, low, smoothstep(0.15, -0.1, vY));
    vec3 col = tint * mix(0.62, 1.12, lit) * mix(0.88, 1.05, vRandom.y);
    float tw = pow(vRandom.z, 400.0) * (0.6 + 0.4 * sin(time * 4.0 + vRandom.y * 20.0));
    col += uAccent * tw * 1.5;                     // faíscas de destaque
    float fade = smoothstep(-0.2, 0.02, vY) * smoothstep(0.47, 0.3, abs(vP.x)); // some na base e nas pontas dos ombros
    if (vRandom.x > fade) discard;                 // dissolve em pontos, não em transparência
    gl_FragColor = vec4(col * uGain, 1.0);
  }
`

// Máscara da silhueta (baixa resolução): esconde o texto atrás do busto e vira o brilho em volta.
const maskFragment = /* glsl */ `
  varying float vY;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    if (length(uv) > 0.5) discard;
    gl_FragColor = vec4(vec3(0.06 * smoothstep(-0.2, -0.05, vY)), 1.0);
  }
`

// Desfoque gaussiano separável (horizontal/vertical) da máscara, para o brilho.
const blurFragment = /* glsl */ `
  precision highp float;
  uniform sampler2D uTex;
  uniform vec2 uDir;
  varying vec2 vUv;
  void main() {
    float w[5];
    w[0] = 0.227; w[1] = 0.1945; w[2] = 0.1216; w[3] = 0.054; w[4] = 0.0162;
    float m = texture2D(uTex, vUv).r * w[0];
    for (int i = 1; i < 5; i++) {
      vec2 o = uDir * float(i) * 1.5;
      m += (texture2D(uTex, vUv + o).r + texture2D(uTex, vUv - o).r) * w[i];
    }
    gl_FragColor = vec4(m, m, m, 1.0);
  }
`

// Fundo: brilho atrás do busto + texto gigante pixelado.
const backdropVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const backdropFragment = /* glsl */ `
  uniform sampler2D uText, uMask, uBlur;
  uniform float uAspect, uHeadY;
  uniform vec3 uGlow, uAccent;
  varying vec2 vUv;
  void main() {
    float near = texture2D(uMask, vUv).r;
    float wide = texture2D(uBlur, vUv).r;
    float inside = smoothstep(0.08, 0.45, near);
    // halo lavanda fraco só por fora da silhueta
    vec3 col = uGlow * min(wide, 1.0) * 0.16 * (1.0 - inside);
    // brilho amarelo forte saindo dos ombros, embaixo
    vec2 pb = (vUv - vec2(0.5, -0.02)) * vec2(uAspect * 0.75, 2.6);
    float base = exp(-dot(pb, pb) * 2.2) * smoothstep(0.0, 0.5, wide + 0.2);
    col += vec3(0.95, 0.92, 0.5) * base * 0.45;
    // texto pixelado claro; some atrás da cabeça
    float text = texture2D(uText, vUv).r;
    text *= 1.0 - smoothstep(0.06, 0.22, near);
    col += vec3(0.8, 0.79, 0.83) * text;
    gl_FragColor = vec4(col, 1.0);
  }
`

const mapClamp = (v, a, b, c, d) => c + (Math.min(Math.max(v, a), b) - a) / (b - a) * (d - c)

// Texto em baixíssima resolução + NearestFilter = letras pixeladas, como na referência.
function drawText(canvas, text, aspect, textY, x0 = 0, x1 = 1) {
  const W = 210
  const H = Math.max(30, Math.round(W / aspect))
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  const font = (s) => `400 ${s}px "Helvetica Neue", Helvetica, Arial, sans-serif`
  let size = H * 0.27
  g.font = font(size)
  if ('letterSpacing' in g) g.letterSpacing = `${size * 0.06}px`
  size = Math.min(size, (size * W * (x1 - x0) * 0.98) / g.measureText(text).width)
  g.font = font(size)
  if ('letterSpacing' in g) g.letterSpacing = `${size * 0.06}px`
  g.fillStyle = '#fff'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, W * (x0 + x1) / 2, H * (1 - textY))
  // binariza: pixels duros, sem cinza de antisserrilhado
  const img = g.getImageData(0, 0, W, H)
  for (let i = 0; i < img.data.length; i += 4) img.data[i] = img.data[i + 1] = img.data[i + 2] = img.data[i] > 90 ? 255 : 0
  g.putImageData(img, 0, 0)
}

export function createParticleScene(canvas, { text = '' } = {}) {
  const mobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760
  const N = mobile ? 224 : 400
  const dpr = Math.min(window.devicePixelRatio, 2)

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  renderer.setPixelRatio(dpr)
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setClearColor(BG, 1)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, window.innerWidth / window.innerHeight, 0.1, 100)
  camera.position.set(0, 0, 6)
  camera.lookAt(0, 0, 0)

  const group = new THREE.Group()
  const BUST_SCALE = 2.2
  group.scale.setScalar(BUST_SCALE)
  scene.add(group)

  // Começa como uma nuvem solta; quando o worker devolve o busto, as partículas voam até ele.
  const count = N * N
  const cloud = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) {
    const r = 0.5 + Math.random() * 1.2
    const t = Math.random() * Math.PI * 2
    const u = Math.random() * 2 - 1
    const k = Math.sqrt(1 - u * u)
    cloud[i * 4] = r * k * Math.cos(t)
    cloud[i * 4 + 1] = r * u * 0.7
    cloud[i * 4 + 2] = r * k * Math.sin(t) * 0.4
    cloud[i * 4 + 3] = Math.random()
  }
  const startTex = new THREE.DataTexture(cloud, N, N, THREE.RGBAFormat, THREE.FloatType)
  startTex.needsUpdate = true
  const originTex = new THREE.DataTexture(cloud.slice(), N, N, THREE.RGBAFormat, THREE.FloatType)
  originTex.needsUpdate = true
  let formedAt = -1
  const worker = new Worker(new URL('./bustWorker.js', import.meta.url), { type: 'module' })
  worker.onmessage = (e) => {
    originTex.image.data = e.data
    originTex.needsUpdate = true
    formedAt = performance.now()
    worker.terminate()
  }
  worker.postMessage({ count })

  const positions = new DoubleTarget(N, N, { type: THREE.FloatType, filter: THREE.NearestFilter })
  const fluid = new Fluid(renderer)

  const projMat = new THREE.Matrix4()
  const camRot = new THREE.Matrix3()
  const invRot = new THREE.Matrix3()
  const sim = new FullscreenPass(
    new THREE.ShaderMaterial({
      vertexShader: simVertex,
      fragmentShader: simFragment,
      uniforms: {
        uPos: { value: originTex },
        uOrigin: { value: originTex },
        uVel: { value: null },
        uDen: { value: null },
        time: { value: 0 },
        HZ: { value: 1 },
        pull: { value: 0 },
        projMat: { value: projMat },
        modelMat: { value: group.matrixWorld },
        camRot: { value: camRot },
        invRot: { value: invRot },
      },
      depthTest: false,
      depthWrite: false,
    }),
  )

  const geo = new THREE.BufferGeometry()
  const uvs = new Float32Array(count * 3)
  const rnd = new Float32Array(count * 4)
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = y * N + x
      uvs[i * 3] = (x + 0.5) / N
      uvs[i * 3 + 1] = (y + 0.5) / N
    }
  }
  for (let i = 0; i < rnd.length; i++) rnd[i] = Math.random()
  geo.setAttribute('position', new THREE.BufferAttribute(uvs, 3))
  geo.setAttribute('random', new THREE.BufferAttribute(rnd, 4))

  const pointsMat = new THREE.ShaderMaterial({
    vertexShader: pointsVertex,
    fragmentShader: pointsFragment,
    uniforms: {
      uPos: { value: startTex },
      uDPR: { value: dpr },
      uSize: { value: 2.1 },
      uGain: { value: 1.0 },
      uAccent: { value: ACCENT },
      uTop: { value: LAVENDER },
      time: { value: 0 },
    },
    blending: THREE.NoBlending,
    depthTest: true,
    depthWrite: true,
  })
  const points = new THREE.Points(geo, pointsMat)
  points.frustumCulled = false
  group.add(points)

  const MASK_DIV = 4
  const maskTarget = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false })
  const blurA = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false })
  const blurB = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false })
  const blur = new FullscreenPass(
    new THREE.ShaderMaterial({
      vertexShader: simVertex,
      fragmentShader: blurFragment,
      uniforms: { uTex: { value: null }, uDir: { value: new THREE.Vector2() } },
      depthTest: false,
      depthWrite: false,
    }),
  )
  const blurPass = (src, dst, dx, dy) => {
    blur.material.uniforms.uTex.value = src.texture
    blur.material.uniforms.uDir.value.set(dx / dst.width, dy / dst.height)
    blur.render(renderer, dst)
  }
  const maskMat = new THREE.ShaderMaterial({
    vertexShader: pointsVertex,
    fragmentShader: maskFragment,
    uniforms: {
      uPos: pointsMat.uniforms.uPos,
      uDPR: { value: 1 / MASK_DIV },
      uSize: { value: 7 },
    },
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })

  // Fundo atrás do busto
  const textCanvas = document.createElement('canvas')
  const textTex = new THREE.CanvasTexture(textCanvas)
  textTex.magFilter = THREE.NearestFilter
  textTex.minFilter = THREE.NearestFilter
  textTex.generateMipmaps = false
  const backdropMat = new THREE.ShaderMaterial({
    vertexShader: backdropVertex,
    fragmentShader: backdropFragment,
    uniforms: {
      uText: { value: textTex },
      uMask: { value: maskTarget.texture },
      uBlur: { value: blurB.texture },
      uAspect: { value: 1 },
      uHeadY: { value: 0.6 },
      uGlow: { value: new THREE.Color('#b3a6f2') },
      uAccent: { value: ACCENT },
    },
    depthTest: false,
    depthWrite: false,
  })
  const BACK_Z = -2
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), backdropMat)
  backdrop.position.z = BACK_Z
  backdrop.renderOrder = -1
  scene.add(backdrop)

  // Enquadramento: o busto fica centralizado e encostado na base da tela.
  const layout = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    const aspect = w / h
    renderer.setSize(w, h)
    maskTarget.setSize(Math.ceil(w / MASK_DIV), Math.ceil(h / MASK_DIV))
    blurA.setSize(Math.ceil(w / 8), Math.ceil(h / 8))
    blurB.setSize(Math.ceil(w / 8), Math.ceil(h / 8))
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    const halfH = Math.tan(THREE.MathUtils.degToRad(15)) * 6
    // topo da cabeça a ~85% da altura, base do busto saindo pela parte de baixo;
    // em telas estreitas o busto encolhe para caber na largura
    const s = Math.min(BUST_SCALE, (halfH * aspect * 2 * 0.95) / 1.15)
    group.scale.setScalar(s)
    group.position.y = halfH * 0.46 - 0.82 * s
    const headY = 0.5 + (group.position.y + 0.48 * s) / (halfH * 2)
    const bh = Math.tan(THREE.MathUtils.degToRad(15)) * (6 - BACK_Z) * 2
    backdrop.scale.set(bh * aspect, bh, 1)
    backdropMat.uniforms.uAspect.value = aspect
    backdropMat.uniforms.uHeadY.value = headY
    // a frase fica no vão entre a lista de projetos (esq.) e a coluna de texto (dir.), para aparecer inteira
    const free = w > 1100 ? [360 / w, (w - 90 - 380 - 16) / w] : [0.02, 0.98]
    drawText(textCanvas, text, aspect, 0.69, free[0], free[1]) // altura como na referência: ~31% do topo
    textTex.needsUpdate = true
  }
  layout()
  window.addEventListener('resize', layout)

  // Entrada do cursor / toque
  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
  const prev = { ...mouse }
  let lastSplat = 0
  const onPointer = (e) => {
    mouse.x = e.clientX
    mouse.y = e.clientY
  }
  const onTouch = (e) => {
    const t = e.touches[0]
    if (t) {
      mouse.x = t.clientX
      mouse.y = t.clientY
    }
  }
  window.addEventListener('pointermove', onPointer)
  window.addEventListener('touchstart', onTouch, { passive: true })
  window.addEventListener('touchmove', onTouch, { passive: true })

  const a = new THREE.Vector2()
  const b = new THREE.Vector2()
  const start = performance.now()
  let last = start
  let frames = 0
  let raf = 0

  const frame = () => {
    raf = requestAnimationFrame(frame)
    const now = performance.now()
    const dt = Math.min((now - last) / 1000, 1 / 20)
    last = now
    const HZ = dt * 60
    const time = (now - start) / 1000
    const w = window.innerWidth
    const h = window.innerHeight

    // Splat do cursor no fluido
    const dx = mouse.x - prev.x
    const dy = mouse.y - prev.y
    const len = Math.hypot(dx, dy)
    if (len > 0.01) {
      const radius = mapClamp(len, 0, 5, 0, 60) * 0.6 * (mobile ? 0.8 : 1)
      const mult = mapClamp(len, 0, 15, 0, 10)
      b.set(mouse.x / w, 1 - mouse.y / h)
      if (now - lastSplat > 50) a.copy(b)
      else a.set(prev.x / w, 1 - prev.y / h)
      fluid.splat(a, b, dx * mult, -dy * mult, radius, w / h)
      lastSplat = now
    }
    prev.x = mouse.x
    prev.y = mouse.y
    fluid.step()

    // O busto vira levemente para olhar o cursor
    const mx = (mouse.x / w) * 2 - 1
    const my = (mouse.y / h) * 2 - 1
    group.rotation.y += (-0.15 + mx * 0.5 - group.rotation.y) * 0.04
    group.rotation.x += (0.12 + my * 0.22 - group.rotation.x) * 0.04
    group.updateMatrixWorld()
    camera.updateMatrixWorld()
    projMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    camRot.setFromMatrix4(camera.matrixWorld)
    invRot.setFromMatrix4(group.matrixWorld).invert()

    // Simulação: antes do worker responder, as partículas só flutuam; depois voam até o busto
    // (puxão forte no começo) e se prendem à superfície.
    const since = formedAt < 0 ? -1 : (now - formedAt) / 1000
    const su = sim.material.uniforms
    su.uPos.value = frames === 0 ? startTex : positions.read.texture
    su.uVel.value = fluid.velocityTexture
    su.uDen.value = fluid.densityTexture
    su.time.value = time
    su.HZ.value = HZ
    su.pull.value = since < 0 ? 0 : mapClamp(since, 0, 1.5, 0.025, 0.04)
    sim.render(renderer, positions.write)
    positions.swap()
    frames++

    pointsMat.uniforms.uPos.value = positions.read.texture
    pointsMat.uniforms.time.value = time
    // 1) silhueta em baixa resolução  2) cena final (o fundo lê a silhueta)
    backdrop.visible = false
    points.material = maskMat
    renderer.setClearColor(0x000000, 1)
    renderer.setRenderTarget(maskTarget)
    renderer.render(scene, camera)
    blurPass(maskTarget, blurA, 1, 0)
    blurPass(blurA, blurB, 0, 1)
    blurPass(blurB, blurA, 2, 0)
    blurPass(blurA, blurB, 0, 2)
    backdrop.visible = true
    points.material = pointsMat
    renderer.setClearColor(BG, 1)
    renderer.setRenderTarget(null)
    renderer.render(scene, camera)
  }
  frame()

  return () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('pointermove', onPointer)
    window.removeEventListener('touchstart', onTouch)
    window.removeEventListener('touchmove', onTouch)
    window.removeEventListener('resize', layout)
    fluid.dispose()
    positions.dispose()
    sim.dispose()
    worker.terminate()
    originTex.dispose()
    startTex.dispose()
    geo.dispose()
    pointsMat.dispose()
    backdropMat.dispose()
    maskMat.dispose()
    maskTarget.dispose()
    blurA.dispose()
    blurB.dispose()
    blur.dispose()
    backdrop.geometry.dispose()
    textTex.dispose()
    renderer.dispose()
  }
}
