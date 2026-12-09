import { useEffect, useState } from 'react'

// Monitor com números reais do navegador de quem visita: FPS, tempo na página,
// tamanho da tela e quanto do portfólio já foi explorado.
export default function SystemMonitor({ explored }) {
  const [fps, setFps] = useState([])
  const [up, setUp] = useState(0)
  const [size, setSize] = useState(() => `${window.innerWidth}×${window.innerHeight}`)

  useEffect(() => {
    let raf = 0
    let frames = 0
    let t0 = performance.now()
    const start = t0
    // Conta quantos quadros passam a cada 0,5s -> isso é o FPS. Guarda os 30 últimos para o gráfico.
    const loop = (t) => {
      frames += 1
      if (t - t0 >= 500) {
        const v = Math.round((frames * 1000) / (t - t0))
        setFps((a) => [...a.slice(-29), v])
        setUp(Math.floor((t - start) / 1000))
        frames = 0
        t0 = t
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    const onResize = () => setSize(`${window.innerWidth}×${window.innerHeight}`)
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const cur = fps.at(-1) ?? 0
  const max = Math.max(60, ...fps)
  // Transforma os FPS em pontos (x,y) para desenhar o gráfico com SVG <polyline>.
  const pts = fps.map((v, i) => `${(i / 29) * 100},${30 - (v / max) * 28}`).join(' ')
  const mm = String(Math.floor(up / 60)).padStart(2, '0')
  const ss = String(up % 60).padStart(2, '0')

  return (
    <div className="t-monitor">
      <div className="t-meter">
        <span>FPS</span>
        <b>{cur}</b>
        <svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
          <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="t-meter">
        <span>UPTIME</span>
        <b>
          {mm}:{ss}
        </b>
        <i className="t-bar">
          <i style={{ width: `${(up % 60) * (100 / 60)}%` }} />
        </i>
      </div>
      <div className="t-meter">
        <span>TELA</span>
        <b>{size}</b>
      </div>
      <div className="t-meter">
        <span>EXPLORADO</span>
        <b>{explored}%</b>
        <i className="t-bar">
          <i style={{ width: `${explored}%` }} />
        </i>
      </div>
    </div>
  )
}
