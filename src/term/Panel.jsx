import { useState } from 'react'

// Janelinha com título "> nome" e botões de minimizar/fechar que funcionam de verdade:
// "—" recolhe o conteúdo; "✕" fecha e deixa um botão para reabrir.
// children = tudo que você coloca dentro de <Panel>...</Panel>. É isso que deixa ele reutilizável.
export default function Panel({ title, className = '', children, actions }) {
  // Dois estados: minimizado (min) e fechado (closed). Os dois começam como false.
  const [min, setMin] = useState(false)
  const [closed, setClosed] = useState(false)

  // Fechado? Mostra só um botão para reabrir.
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
      {/* Minimizado? Esconde o conteúdo e deixa só o título. */}
      {!min && <div className="t-panel-body">{children}</div>}
    </section>
  )
}
