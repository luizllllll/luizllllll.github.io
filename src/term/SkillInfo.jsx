import { useEffect, useRef, useState } from 'react'
import { skills } from '../data'
import { Brand, Icon, PROJECT_ICON } from './icons'
import { skillLinks } from './skillLinks'

// Janela "man <skill>": resumo digitado + projetos e certificados que usam a skill.
// ←/→ troca de skill, Esc fecha.
export default function SkillInfo({ label, onChange, onClose, onOpen, onCert }) {
  const i = skills.findIndex((s) => s.label === label)
  const skill = skills[i]
  // Descobre sozinho quais projetos e certificados usam esta skill (ver skillLinks.js).
  const links = skillLinks(skill)
  const closeBtn = useRef(null)
  const [n, setN] = useState(0)

  useEffect(() => {
    closeBtn.current?.focus()
  }, [])

  // digita o resumo (reinicia ao trocar de skill)
  useEffect(() => {
    const total = skill.summary.length
    let k = 0
    const t = setInterval(() => {
      k += 2
      setN(Math.min(k, total))
      if (k >= total) clearInterval(t)
    }, 16)
    return () => {
      clearInterval(t)
      setN(0)
    }
  }, [skill])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onChange(skills[(i + 1) % skills.length].label)
      if (e.key === 'ArrowLeft') onChange(skills[(i - 1 + skills.length) % skills.length].label)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [i, onChange, onClose])

  const cmd = skill.label.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="t-viewer" role="dialog" aria-modal="true" aria-label={skill.label} onClick={onClose}>
      <div className="t-viewer-box t-skillbox" onClick={(e) => e.stopPropagation()}>
        <header className="t-panel-head">
          <h2 className="t-panel-title">&gt; man {cmd}</h2>
          <span className="t-dim">
            {i + 1}/{skills.length}
          </span>
          <span className="t-panel-btns">
            <button onClick={() => onChange(skills[(i - 1 + skills.length) % skills.length].label)} aria-label="Skill anterior">
              ‹
            </button>
            <button onClick={() => onChange(skills[(i + 1) % skills.length].label)} aria-label="Próxima skill">
              ›
            </button>
            <button ref={closeBtn} onClick={onClose} aria-label="Fechar">
              ✕
            </button>
          </span>
        </header>

        <div className="t-skill-top" key={skill.label}>
          <span className="t-skill-icon">
            <Brand name={skill.icon} size={56} />
          </span>
          <div>
            <h3 className="t-skill-name">{skill.label}</h3>
            <p className="t-skill-sum">
              {skill.summary.slice(0, n)}
              {n < skill.summary.length && <span className="t-caret" aria-hidden="true" />}
            </p>
          </div>
        </div>

        <div className="t-skill-sec">
          <p className="t-accent">&gt; grep -l &quot;{skill.label}&quot; projetos/</p>
          {links.projects.length ? (
            <div className="t-skill-links">
              {links.projects.map((p) => (
                <button key={p.slug} onClick={() => onOpen(p.slug)}>
                  <Icon name={PROJECT_ICON[p.slug]} size={16} /> {p.titleBold}
                </button>
              ))}
            </div>
          ) : (
            <p className="t-dim">nenhum projeto publicado ainda.</p>
          )}
        </div>

        <div className="t-skill-sec">
          <p className="t-accent">&gt; grep -l &quot;{skill.label}&quot; certificados/</p>
          {links.certs.length ? (
            <div className="t-skill-links">
              {links.certs.map((c) => (
                <button key={c.code} onClick={() => onCert(c.i)}>
                  <Icon name="award" size={16} /> {c.name}
                </button>
              ))}
            </div>
          ) : (
            <p className="t-dim">nenhum certificado específico.</p>
          )}
        </div>

        <p className="t-dim t-skill-hint">←/→ troca de skill · Esc fecha</p>
      </div>
    </div>
  )
}
