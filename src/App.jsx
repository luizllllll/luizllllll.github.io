import { useCallback, useEffect, useMemo, useState } from 'react'
import { blocks, profile, projects } from './data'
import ParticleCanvas from './components/ParticleCanvas'
import ProjectDetail from './components/ProjectDetail'
import Thumb from './components/Thumb'
import Clock from './components/Clock'
import { Mark } from './components/Icons'

// Rota simples por hash: #/trabalho/<slug> abre o case (permite link direto e botão voltar).
function slugFromHash() {
  const m = window.location.hash.match(/^#\/trabalho\/(.+)$/)
  return m ? decodeURIComponent(m[1]) : null
}

const ALL = 'Todos'

export default function App() {
  const [slug, setSlug] = useState(slugFromHash)
  const [tag, setTag] = useState(ALL)

  useEffect(() => {
    const onHash = () => setSlug(slugFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const open = useCallback((s) => {
    window.location.hash = `/trabalho/${s}`
  }, [])
  const close = useCallback(() => {
    history.pushState('', document.title, window.location.pathname + window.location.search)
    setSlug(null)
  }, [])

  const tags = useMemo(() => [ALL, ...new Set(projects.flatMap((p) => p.tags))], [])
  const visible = tag === ALL ? projects : projects.filter((p) => p.tags.includes(tag))

  const contact = [
    { label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
    ...profile.links.map((l) => ({ label: l.label, value: l.href.replace(/^https?:\/\/(www\.)?/, ''), href: l.href })),
  ]

  return (
    <>
      <ParticleCanvas />

      <div className="ui">
        <a className="brand glow" href="#" onClick={close}>
          <Mark />
          <span>
            <span className="brand-name">{profile.name}</span>
            <span className="brand-sub">{profile.role.join(' ')}</span>
          </span>
        </a>

        <div className="counter" title={`${projects.length} projetos`}>
          {String(projects.length).padStart(2, '0')}
        </div>

        <div className="tags" role="group" aria-label="Filtrar projetos">
          {tags.map((t) => (
            <button key={t} className={`chip ${t === tag ? 'active' : ''}`} onClick={() => setTag(t)} aria-pressed={t === tag}>
              {t}
            </button>
          ))}
        </div>

        <div className="list">
          {visible.map((p) => (
            <a
              key={p.slug}
              className="card"
              href={`#/trabalho/${p.slug}`}
              onClick={(e) => {
                e.preventDefault()
                open(p.slug)
              }}
            >
              <Thumb project={p} />
              <div className="meta">
                <span>{`${p.titleBold}\n${p.titleSerif}`}</span>
                <span className="muted">{`${p.role}\n${p.year}`}</span>
              </div>
            </a>
          ))}
        </div>

        <div className="about glow">
          {blocks.map((b) => (
            <section key={b.title}>
              <h2>[{b.title}]</h2>
              {b.paragraphs?.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {b.clock && (
                <p>
                  <Clock city={profile.city} timeZone={profile.timeZone} />
                </p>
              )}
              {b.list && (
                <ul>
                  {b.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {b.certs?.map((c) => (
                <a key={c.href} className="cert" href={c.href} target="_blank" rel="noreferrer">
                  {c.name} <span className="muted">· {c.org}</span>
                </a>
              ))}
            </section>
          ))}
          <section>
            <h2>[contato]</h2>
            {contact.map((c) => (
              <a key={c.label} href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                {c.label} -&gt; {c.value}
              </a>
            ))}
          </section>
        </div>
      </div>

      {slug && <ProjectDetail slug={slug} onClose={close} onOpen={open} />}
    </>
  )
}
