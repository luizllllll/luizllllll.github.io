import { useState } from 'react'

// Janelinha com título "> nome" e botões de minimizar/fechar que funcionam de verdade:
// "—" recolhe o conteúdo; "✕" fecha e deixa um botão para reabrir.
export default function Panel({ title, className = '', children, actions }) {
  const [min, setMin] = useState(false)
  const [closed, setClosed] = useState(false)

  if (closed) {
    return (
      <button className={`t-panel t-panel-closed ${className}`} onClick={() => setClosed(false)}>
        <span className="t-panel-title">&gt; {title}</span>
        <span className="t-dim">[reabrir]</span>
      </button>
    )
  }

  return (
    <section className={`t-panel ${min ? 'is-min' : ''} ${className}`}>
      <header className="t-panel-head">
        <h2 className="t-panel-title">&gt; {title}</h2>
        {actions}
        <span className="t-panel-btns">
          <button onClick={() => setMin((v) => !v)} aria-label={min ? `Expandir ${title}` : `Minimizar ${title}`} aria-expanded={!min}>
            {min ? '+' : '—'}
          </button>
          <button onClick={() => setClosed(true)} aria-label={`Fechar ${title}`}>
            ✕
          </button>
        </span>
      </header>
      {!min && <div className="t-panel-body">{children}</div>}
    </section>
  )
}
