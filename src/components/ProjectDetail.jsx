import { useEffect, useRef } from 'react'
import { projects } from '../data'
import Thumb from './Thumb'
import Media from './Media'
import { Arrow } from './Icons'

export default function ProjectDetail({ slug, onClose, onOpen }) {
  const root = useRef(null)
  const index = projects.findIndex((p) => p.slug === slug)
  const project = projects[index]
  const next = projects[(index + 1) % projects.length]

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    if (root.current) root.current.scrollTop = 0
  }, [slug])

  if (!project) return null

  return (
    <div className="detail" key={slug} ref={root} role="dialog" aria-modal="true" aria-label={project.titleBold}>
      <div className="detail-bar">
        <button className="link-btn" onClick={onClose}>
          ← Voltar
        </button>
        <span className="muted">
          {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
        </span>
      </div>

      <div className="detail-inner">
        <h1 className="detail-title detail-anim">
          {project.titleBold}
          <span>{project.titleSerif}</span>
        </h1>

        {project.shortDesc && <p className="detail-lead detail-anim">{project.shortDesc}</p>}

        <dl className="detail-facts detail-anim">
          <div>
            <dt>Ano</dt>
            <dd>{project.year}</dd>
          </div>
          <div>
            <dt>Papel</dt>
            <dd>{project.role}</dd>
          </div>
          <div>
            <dt>Áreas</dt>
            <dd>{project.tags.join(', ')}</dd>
          </div>
        </dl>

        {project.links?.length > 0 && (
          <div className="detail-links detail-anim">
            {project.links.map((l) => (
              <a key={l.href} className="detail-link" href={l.href} target="_blank" rel="noreferrer">
                {l.label}
                <Arrow size={14} />
              </a>
            ))}
          </div>
        )}

        <div className="detail-anim">
          <Thumb project={project} className="detail-cover" />
        </div>

        <div className="detail-text detail-anim">
          <h2>[descrição]</h2>
          {project.fullDesc.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        {project.blocks.map((b, i) => (
          <figure key={i} className="detail-block">
            <Media src={b.media} label={`Mídia ${i + 1}`} />
            <figcaption>{b.desc}</figcaption>
          </figure>
        ))}

        <button className="next" onClick={() => onOpen(next.slug)}>
          <span className="muted">Próximo projeto</span>
          <span className="next-title">{next.titleBold}</span>
          <Arrow size={28} />
        </button>
      </div>
    </div>
  )
}
