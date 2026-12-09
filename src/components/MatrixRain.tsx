import { useEffect, useRef, type CSSProperties } from 'react'

/**
 * Chuva de caracteres estilo Matrix, discreta, para ficar atrás da interface.
 *
 * - 3 camadas de profundidade (longe = menor, mais lenta e mais apagada).
 * - Os caracteres ficam parados numa grade e a "cabeça" de cada gota passa acendendo,
 *   deixando um rastro que se apaga aos poucos; alguns trocam de símbolo no caminho.
 * - Perto do cursor os caracteres acendem e se afastam um pouco; ao mexer o mouse
 *   (ou clicar) saem pulsos que iluminam o que tocam.
 * - Glifos pré-desenhados em atlas (drawImage é bem mais barato que fillText).
 * - Não captura cliques (pointer-events: none). Com prefers-reduced-motion (ex.: Windows com
 *   "Efeitos de animação" desligado) continua caindo, mas a 35% da velocidade e sem reagir ao mouse.
 */
export type MatrixRainProps = {
  /** Cor dos caracteres. */
  color?: string
  /** Cor de fundo do canvas; null = transparente. */
  background?: string | null
  /** Multiplicador de velocidade (1 = padrão, lento). */
  speed?: number
  /** Multiplicador de quantidade de colunas (1 = padrão). */
  density?: number
  /** Opacidade máxima dos caracteres mais claros (recomendado 0.05–0.15). */
  intensity?: number
  /** Tamanho base da fonte, em px (camada da frente). */
  fontSize?: number
  /** Reage ao mouse. */
  interactive?: boolean
  /** Congela a animação. */
  paused?: boolean
  className?: string
  style?: CSSProperties
}

const GLYPHS = '0101011001ABCDEF0123456789{}[]()<>/\\=+-*;:$#&|_~λ'
// 3 camadas: quanto mais ao fundo, menor, mais lenta e mais apagada -> sensação de profundidade.
const LAYERS = [
  { scale: 0.62, speed: 0.5, alpha: 0.4, share: 0.5 }, // fundo
  { scale: 0.8, speed: 0.75, alpha: 0.7, share: 0.32 },
  { scale: 1, speed: 1, alpha: 1, share: 0.2 }, // frente
]
const RING = 64 // símbolos guardados por gota (repetem pela coluna)

// Cada "gota" é uma coluna de caracteres caindo.
type Drop = {
  x: number
  head: number // posição da cabeça, em linhas (fracionária)
  v: number // linhas por segundo
  len: number // tamanho do rastro, em linhas
  layer: number
  chars: Uint8Array
  wobble: number
}

type Pulse = { x: number; y: number; t: number; life: number; max: number }

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

// Truque de desempenho: desenha todos os caracteres UMA vez numa imagem (atlas).
// Depois, a cada quadro, só copia o pedaço certo (drawImage), que é bem mais rápido que escrever texto.
function makeAtlas(size: number, color: string, blur: number): HTMLCanvasElement {
  const cell = Math.ceil(size * 1.25)
  const c = document.createElement('canvas')
  c.width = cell * GLYPHS.length
  c.height = cell
  const g = c.getContext('2d')!
  g.font = `${size}px "JetBrains Mono", Consolas, monospace`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = color
  if (blur) {
    g.shadowColor = color
    g.shadowBlur = blur
  }
  for (let i = 0; i < GLYPHS.length; i++) g.fillText(GLYPHS[i], i * cell + cell / 2, cell / 2)
  return c
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const glyph = () => (Math.random() * GLYPHS.length) | 0

export default function MatrixRain({
  color = '#00FF41',
  background = '#050807',
  speed = 1,
  density = 1,
  intensity = 0.15,
  fontSize = 16,
  interactive = true,
  paused = false,
  className,
  style,
}: MatrixRainProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  // Valores que podem mudar sem reconstruir tudo.
  const live = useRef({ speed, intensity, interactive, paused })
  useEffect(() => {
    live.current = { speed, intensity, interactive, paused }
  }, [speed, intensity, interactive, paused])

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const [r, g, b] = hexToRgb(color)
    const headColor = `rgb(${r + (255 - r) * 0.55}, ${g + (255 - g) * 0.55}, ${b + (255 - b) * 0.55})`

    let dpr = 1
    let W = 0
    let H = 0
    let drops: Drop[] = []
    let atlases: { body: HTMLCanvasElement; head: HTMLCanvasElement; cell: number; step: number }[] = []
    const pulses: Pulse[] = []
    const mouse = { x: -1e4, y: -1e4, lastX: 0, lastY: 0, lastPulse: 0 }

    const spawn = (d: Drop, fromTop: boolean) => {
      const L = LAYERS[d.layer]
      const step = atlases[d.layer].step
      d.len = Math.round(rand(10, 28))
      d.v = rand(2.2, 5.5) * L.speed
      d.head = fromTop ? -rand(0, (H / step) * 0.6) : rand(0, H / step + d.len)
      d.wobble = rand(0, Math.PI * 2)
    }

    // Monta tudo do zero: tamanho do canvas, atlas e gotas. Roda no início e quando a janela muda de tamanho.
    const build = () => {
      // dpr = densidade da tela. Em tela de alta resolução desenha maior para não ficar borrado (máx. 2 para não pesar).
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = canvas.clientWidth
      H = canvas.clientHeight
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      atlases = LAYERS.map((L) => {
        const size = Math.round(fontSize * L.scale * dpr)
        return {
          body: makeAtlas(size, color, 0),
          head: makeAtlas(size, headColor, 3 * dpr), // brilho só na cabeça, e pequeno
          cell: Math.ceil(size * 1.25),
          step: (fontSize * L.scale * 1.15),
        }
      })

      drops = []
      LAYERS.forEach((L, layer) => {
        const colW = fontSize * L.scale * 1.05
        const cols = Math.floor(W / colW)
        const n = Math.round(cols * density * L.share * 1.6)
        const used = new Set<number>()
        for (let i = 0; i < n; i++) {
          let col = (Math.random() * cols) | 0
          for (let tries = 0; used.has(col) && tries < 4; tries++) col = (Math.random() * cols) | 0
          used.add(col)
          const d: Drop = { x: col * colW + colW / 2, head: 0, v: 0, len: 0, layer, chars: new Uint8Array(RING), wobble: 0 }
          for (let k = 0; k < RING; k++) d.chars[k] = glyph()
          spawn(d, false)
          drops.push(d)
        }
      })
    }

    // Desenha UM quadro. dt = tempo desde o quadro anterior, em segundos.
    const draw = (dt: number, time: number) => {
      const { speed: rawSpd, intensity: inten, interactive: rawInter } = live.current
      const spd = reduce ? rawSpd * 0.35 : rawSpd
      const inter = rawInter && !reduce
      ctx.clearRect(0, 0, W, H)

      // pulsos
      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].t += dt
        if (pulses[i].t > pulses[i].life) pulses.splice(i, 1)
      }

      const R = 140 // raio de influência do cursor
      const mx = inter ? mouse.x : -1e4
      const my = inter ? mouse.y : -1e4

      for (const d of drops) {
        const A = atlases[d.layer]
        const L = LAYERS[d.layer]
        const step = A.step
        // velocidade × tempo = distância. Como usa dt, a velocidade é igual em tela de 60Hz ou 144Hz.
        // velocidade levemente "respirando" para não parecer mecânico
        d.head += d.v * spd * dt * (1 + 0.18 * Math.sin(time * 0.0006 + d.wobble))
        // A gota saiu por baixo da tela? Recomeça lá em cima.
        if ((d.head - d.len) * step > H) {
          spawn(d, true)
          continue
        }
        if (Math.random() < 0.04 * spd) d.chars[(Math.random() * RING) | 0] = glyph()

        const headRow = Math.floor(d.head)
        const frac = d.head - headRow
        const half = A.cell / dpr / 2

        for (let k = 0; k <= d.len; k++) {
          const row = headRow - k
          if (row < 0) break
          const y = row * step + step / 2
          if (y > H + step) continue
          const fade = 1 - (k + frac) / (d.len + 1)
          if (fade <= 0) continue
          let a = L.alpha * inten * (k === 0 ? 1 : 0.85 * fade * fade)
          let x = d.x

          // Efeito do mouse: perto do cursor o caractere brilha mais e se afasta um pouquinho.
          if (mx > -1e3) {
            const dx = x - mx
            const dy = y - my
            const dist = Math.hypot(dx, dy)
            if (dist < R) {
              const f = 1 - dist / R
              a *= 1 + 2.4 * f * f
              x += (dx / (dist || 1)) * f * f * 6 // se afasta um pouquinho
            }
          }
          for (const p of pulses) {
            const band = Math.abs(Math.hypot(x - p.x, y - p.y) - (p.t / p.life) * p.max)
            if (band < 26) a *= 1 + 2.2 * (1 - band / 26) * (1 - p.t / p.life)
          }
          if (a < 0.004) continue

          ctx.globalAlpha = Math.min(a, 0.9)
          const gi = d.chars[((row % RING) + RING) % RING]
          const atlas = k === 0 ? A.head : A.body
          ctx.drawImage(atlas, gi * A.cell, 0, A.cell, A.cell, x - half, y - half, A.cell / dpr, A.cell / dpr)
        }
      }

      // anel bem fraco de cada pulso
      ctx.lineWidth = 1
      for (const p of pulses) {
        const k = 1 - p.t / p.life
        ctx.globalAlpha = 0.12 * k * k * Math.min(1, inten * 8)
        ctx.strokeStyle = color
        ctx.beginPath()
        ctx.arc(p.x, p.y, (p.t / p.life) * p.max, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }

    build()

    let raf = 0
    let last = performance.now()
    // O loop da animação: requestAnimationFrame chama esta função a cada quadro (~60 vezes por segundo).
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min((t - last) / 1000, 0.1)
      last = t
      if (!live.current.paused) draw(dt, t)
    }
    raf = requestAnimationFrame(loop)

    const onResize = () => build()
    // Refaz o desenho quando o tamanho da tela muda.
    const ro = new ResizeObserver(onResize)
    ro.observe(canvas)

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
      const now = performance.now()
      const moved = Math.hypot(mouse.x - mouse.lastX, mouse.y - mouse.lastY)
      if (live.current.interactive && moved > 60 && now - mouse.lastPulse > 350) {
        pulses.push({ x: mouse.x, y: mouse.y, t: 0, life: 1.2, max: 120 })
        mouse.lastPulse = now
        mouse.lastX = mouse.x
        mouse.lastY = mouse.y
      }
    }
    const onDown = (e: PointerEvent) => {
      if (!live.current.interactive) return
      const rect = canvas.getBoundingClientRect()
      pulses.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, t: 0, life: 1.6, max: 260 })
    }
    const onLeave = () => {
      mouse.x = mouse.y = -1e4
    }
    if (!reduce) {
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerdown', onDown, { passive: true })
      document.addEventListener('pointerleave', onLeave)
    }

    // Limpeza: quando o componente sai da tela, para a animação e remove os eventos.
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [color, fontSize, density])

  // position fixed + pointerEvents none: fica atrás de tudo e não atrapalha os cliques.
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none', background: background ?? 'transparent', ...style }}
    />
  )
}
