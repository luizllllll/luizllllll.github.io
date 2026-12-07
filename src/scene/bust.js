// Busto 3D (SDF) no estilo de um escaneamento: cabeça em 3/4, pescoço, trapézio e ombros.
// As partículas são sorteadas na superfície (densidade uniforme) e já saem com a luz calculada.
// (Math.sqrt em vez de Math.hypot: bem mais rápido aqui.)

const smin = (a, b, k) => {
  const h = Math.min(Math.max(0.5 + (0.5 * (b - a)) / k, 0), 1)
  return b + (a - b) * h - k * h * (1 - h)
}
const smax = (a, b, k) => -smin(-a, -b, k)

function ell(x, y, z, cx, cy, cz, rx, ry, rz) {
  const u = (x - cx) / rx, v = (y - cy) / ry, w = (z - cz) / rz
  const k0 = Math.sqrt(u * u + v * v + w * w)
  const k1 = Math.sqrt((u * u) / (rx * rx) + (v * v) / (ry * ry) + (w * w) / (rz * rz))
  return (k0 * (k0 - 1)) / k1
}

function cap(x, y, z, ax, ay, az, bx, by, bz, r) {
  const px = x - ax, py = y - ay, pz = z - az
  const dx = bx - ax, dy = by - ay, dz = bz - az
  const h = Math.min(Math.max((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz), 0), 1)
  const ex = px - dx * h, ey = py - dy * h, ez = pz - dz * h
  return Math.sqrt(ex * ex + ey * ey + ez * ez) - r
}

export const BOTTOM = -0.6
const GRID = 0.0032

// Leve ondulação no topo do cabelo.
function curls(x, y, z) {
  const k = 62
  return (Math.sin(x * k) * Math.sin(y * k * 1.1 + 1.3) * Math.sin(z * k + 0.7)) * 0.011
}

// Fisionomia do Luiz (sem ficar literal): volume de cabelo em cima, rosto cheio, sobrancelhas
// marcadas, nariz de base larga, lábios cheios, pescoço grosso e ombros largos.
export function bustSDF(x, y, z) {
  const ax = Math.abs(x)
  // crânio
  let d = ell(x, y, z, 0, 0.55, -0.02, 0.155, 0.19, 0.195)
  // cabelo: volume em cima e franja caindo na testa, com cachos
  let hair = ell(x, y, z, 0, 0.625, -0.025, 0.164, 0.14, 0.203)
  hair = smin(hair, ell(x, y, z, 0, 0.61, 0.11, 0.135, 0.06, 0.08), 0.04) // franja
  hair += curls(x, y, z) * 0.35 * Math.min(Math.max((y - 0.6) / 0.06, 0), 1)
  d = smin(d, hair, 0.03)
  // rosto cheio e arredondado
  d = smin(d, ell(x, y, z, 0, 0.43, 0.05, 0.138, 0.16, 0.14), 0.06)
  d = smin(d, ell(x, y, z, 0, 0.335, 0.05, 0.12, 0.08, 0.125), 0.06) // mandíbula
  d = smin(d, ell(x, y, z, 0, 0.277, 0.115, 0.05, 0.036, 0.048), 0.05) // queixo
  d = smin(d, ell(ax, y, z, 0.088, 0.415, 0.12, 0.05, 0.05, 0.05), 0.05) // bochechas
  d = smin(d, ell(x, y, z, 0, 0.515, 0.145, 0.11, 0.026, 0.045), 0.04) // testa/sobrancelha
  d = smin(d, ell(ax, y, z, 0.062, 0.522, 0.168, 0.045, 0.01, 0.014), 0.012) // sobrancelhas grossas
  d = smax(d, -ell(ax, y, z, 0.058, 0.475, 0.19, 0.034, 0.018, 0.03), 0.025) // olhos
  d = smin(d, ell(ax, y, z, 0.058, 0.474, 0.158, 0.027, 0.017, 0.022), 0.012) // pálpebras
  d = smin(d, cap(x, y, z, 0, 0.49, 0.18, 0, 0.415, 0.228, 0.018), 0.025) // ponte do nariz
  d = smin(d, ell(x, y, z, 0, 0.405, 0.222, 0.032, 0.026, 0.026), 0.02) // ponta do nariz
  d = smin(d, ell(ax, y, z, 0.03, 0.398, 0.2, 0.022, 0.017, 0.018), 0.014) // asas do nariz
  d = smin(d, ell(x, y, z, 0, 0.36, 0.178, 0.042, 0.013, 0.019), 0.014) // lábio de cima
  d = smax(d, -ell(x, y, z, 0, 0.347, 0.19, 0.036, 0.003, 0.012), 0.006) // boca
  d = smin(d, ell(x, y, z, 0, 0.333, 0.173, 0.037, 0.016, 0.019), 0.014) // lábio de baixo
  d = smin(d, ell(ax, y, z, 0.158, 0.455, -0.01, 0.017, 0.048, 0.032), 0.02) // orelhas
  // pescoço grosso, trapézio caído, ombros largos, peito e braços
  let body = cap(x, y, z, 0, 0.1, -0.035, 0, 0.42, -0.025, 0.088)
  body = smin(body, cap(ax, y, z, 0.02, 0.21, -0.06, 0.31, 0.07, -0.05, 0.05), 0.11) // trapézio
  body = smin(body, ell(ax, y, z, 0.355, 0.0, -0.03, 0.095, 0.085, 0.09), 0.09) // ombro
  body = smin(body, ell(x, y, z, 0, -0.4, -0.01, 0.33, 0.46, 0.145), 0.12) // peito
  body = smin(body, ell(ax, y, z, 0.37, -0.3, -0.03, 0.085, 0.32, 0.09), 0.1) // braço
  body = smin(body, ell(ax, y, z, 0.165, -0.07, 0.025, 0.18, 0.12, 0.1), 0.08) // peitoral
  d = smin(d, body, 0.04)
  return Math.max(d, -(y - BOTTOM))
}

function normal(x, y, z) {
  const e = 0.002
  const nx = bustSDF(x + e, y, z) - bustSDF(x - e, y, z)
  const ny = bustSDF(x, y + e, z) - bustSDF(x, y - e, z)
  const nz = bustSDF(x, y, z + e) - bustSDF(x, y, z - e)
  const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1
  return [nx / l, ny / l, nz / l]
}

// Luz de estúdio vinda da frente do rosto (e um pouco de cima) + contraluz leve na borda.
const KEY = (() => {
  const v = [0.3, 0.45, 0.85]
  const l = Math.hypot(...v)
  return v.map((c) => c / l)
})()

// Sorteia pontos numa casca fina da superfície. Uma grade grossa guarda só as células que
// tocam a superfície, e sorteamos dentro delas (densidade uniforme por área).
export function sampleBust(count, headShare = 0.55) {
  const out = new Float32Array(count * 4)
  const regions = [
    { n: Math.round(count * headShare), x: 0.26, y0: 0.2, y1: 0.8, z0: -0.3, z1: 0.3 },
    { n: count - Math.round(count * headShare), x: 0.62, y0: BOTTOM, y1: 0.2, z0: -0.26, z1: 0.22 },
  ]
  const shell = 0.006
  const c = 0.03
  const reach = c * 0.87 + shell + 0.005
  let i = 0
  for (const r of regions) {
    const cells = []
    for (let x = -r.x; x < r.x; x += c)
      for (let y = r.y0; y < r.y1; y += c)
        for (let z = r.z0; z < r.z1; z += c)
          if (Math.abs(bustSDF(x + c / 2, y + c / 2, z + c / 2)) < reach) cells.push(x, y, z)
    const nc = cells.length / 3
    let left = r.n
    while (left > 0) {
      const k = Math.floor(Math.random() * nc) * 3
      const x = cells[k] + Math.random() * c
      const y = cells[k + 1] + Math.random() * c
      const z = cells[k + 2] + Math.random() * c
      if (x > r.x || y > r.y1 || z > r.z1) continue
      if (Math.abs(bustSDF(x, y, z)) > shell) continue
      const n = normal(x, y, z)
      const lam = n[0] * KEY[0] + n[1] * KEY[1] + n[2] * KEY[2]
      const rim = Math.pow(1 - Math.abs(n[2]), 3) // bordas acendem
      // grade de escaneamento: x e y presos a uma malha fina (com um pouco de ruído)
      out[i * 4] = Math.round(x / GRID) * GRID + (Math.random() - 0.5) * GRID * 0.3
      out[i * 4 + 1] = Math.round(y / GRID) * GRID + (Math.random() - 0.5) * GRID * 0.3
      out[i * 4 + 2] = z
      out[i * 4 + 3] = Math.min(1, 0.08 + 0.95 * Math.max(0, (lam + 0.25) / 1.25) ** 1.4 + 0.12 * rim)
      i++
      left--
    }
  }
  return out
}
