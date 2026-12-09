import { useEffect, useRef } from 'react'
import { certificates } from '../data'
import { Icon } from './icons'

// Visualizador de certificado em tela cheia: ←/→ troca, Esc fecha.
export default function CertViewer({ index, onChange, onClose }) {
  const cert = certificates[index]
  const closeBtn = useRef(null)
  const n = certificates.length
  // % n faz dar a volta: depois do último vem o primeiro (e antes do primeiro, o último).
  const prev = () => onChange((index - 1 + n) % n)
  const next = () => onChange((index + 1) % n)

  // Ao abrir, o foco vai para o botão fechar (ajuda quem navega pelo teclado).
  useEffect(() => {
    closeBtn.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onChange((index - 1 + n) % n)
      if (e.key === 'ArrowRight') onChange((index + 1) % n)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, n, onChange, onClose])

  // Clicar no fundo escuro fecha. stopPropagation impede que um clique DENTRO da caixa feche também.
  return (
    <div className="t-viewer" role="dialog" aria-modal="true" aria-label={cert.name} onClick={onClose}>
      <div className="t-viewer-box" onClick={(e) => e.stopPropagation()}>
        <header className="t-panel-head">
          <h2 className="t-panel-title">
            &gt; cat certificados/{cert.code}.pdf
          </h2>
          <span className="t-dim">
            {index + 1}/{n}
          </span>
          <span className="t-panel-btns">
            <button ref={closeBtn} onClick={onClose} aria-label="Fechar">
              ✕
            </button>
          </span>
        </header>

        <div className="t-viewer-stage">
          <button className="t-viewer-nav" onClick={prev} aria-label="Certificado anterior">
            <Icon name="left" size={28} />
          </button>
          <img key={cert.code} src={cert.img} alt={`Certificado: ${cert.name}`} className="t-viewer-img" />
          <button className="t-viewer-nav" onClick={next} aria-label="Próximo certificado">
            <Icon name="right" size={28} />
          </button>
        </div>

        <footer className="t-viewer-foot">
          <div>
            <p className="t-accent">{cert.name}</p>
            <p className="t-dim">
              {cert.org} · Coursera · {cert.date}
            </p>
          </div>
          <div className="t-viewer-actions">
            <a className="t-btn" href={cert.href} target="_blank" rel="noreferrer">
              <Icon name="check" size={16} /> verificar
            </a>
            <a className="t-btn" href={cert.pdf} target="_blank" rel="noreferrer">
              <Icon name="file" size={16} /> abrir PDF
            </a>
          </div>
        </footer>
      </div>
    </div>
  )
}
