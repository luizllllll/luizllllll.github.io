import * as THREE from 'three'

const quad = new THREE.PlaneGeometry(2, 2)
const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

// Desenha um material na tela inteira de um render target.
export class FullscreenPass {
  constructor(material) {
    this.material = material
    this.scene = new THREE.Scene()
    const mesh = new THREE.Mesh(quad, material)
    mesh.frustumCulled = false
    this.scene.add(mesh)
  }
  render(renderer, target) {
    renderer.setRenderTarget(target)
    renderer.render(this.scene, orthoCam)
  }
  dispose() {
    this.material.dispose()
  }
}

export function makeTarget(w, h, { type, filter }) {
  return new THREE.WebGLRenderTarget(w, h, {
    type,
    format: THREE.RGBAFormat,
    minFilter: filter,
    magFilter: filter,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false,
    stencilBuffer: false,
  })
}

// Par de render targets para ping-pong (ler de um, escrever no outro).
export class DoubleTarget {
  constructor(w, h, opts) {
    this.read = makeTarget(w, h, opts)
    this.write = makeTarget(w, h, opts)
  }
  swap() {
    ;[this.read, this.write] = [this.write, this.read]
  }
  dispose() {
    this.read.dispose()
    this.write.dispose()
  }
}
