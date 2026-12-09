import { useEffect, useMemo, useState } from 'react'
import { blocks, certificates, profile, projects, skills } from '../data'
import { Brand, Icon, PROJECT_ICON } from './icons'
import Panel from './Panel'
import CodeEditor from './CodeEditor'
import SystemMonitor from './SystemMonitor'

const sobre = blocks.find((b) => b.title === 'sobre')
const github = profile.links.find((l) => l.label === 'GitHub')

// Efeito de digitação: a cada 18ms soma 1 letra (n) e mostra text.slice(0, n).
// Se a pessoa desligou as animações no sistema, já começa com o texto inteiro.
function Typed({ text, speed = 18 }) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [n, setN] = useState(reduce ? text.length : 0)
  useEffect(() => {
    if (n >= text.length) return
    const t = setTimeout(() => setN((v) => v + 1), speed)
    return () => clearTimeout(t)
  }, [n, text, speed])
  return (
    <>
      {text.slice(0, n)}
      <span className="t-caret" aria-hidden="true" />
    </>
  )
}

// Cartão de projeto. preventDefault impede o link de recarregar a página; quem abre o projeto é o onOpen.
export function ProjectCard({ p, onOpen, compact }) {
  return (
    <a
      className={`t-card ${compact ? 'is-compact' : ''}`}
      href={`#/trabalho/${p.slug}`}
      onClick={(e) => {
        e.preventDefault()
        onOpen(p.slug)
      }}
    >
      <span className="t-card-icon">
        <Icon name={PROJECT_ICON[p.slug]} size={compact ? 34 : 40} stroke={1.6} />
      </span>
      <span className="t-card-body">
        <h3>{p.titleBold}</h3>
        <span className="t-card-sub">{p.titleSerif}</span>
        <p>{p.shortDesc}</p>
        <span className="t-hashtags">
          {p.tags.map((t) => (
            <span key={t}>#{t.toLowerCase().replace(/\s+/g, '')}</span>
          ))}
        </span>
      </span>
      <span className="t-card-go" aria-hidden="true">
        <Icon name="right" size={18} />
      </span>
    </a>
  )
}

function SkillButton({ s, onSkill }) {
  return (
    <li>
      <button onClick={() => onSkill(s.label)} aria-label={`${s.label}: ver resumo`} title="ver resumo">
        <Brand name={s.icon} />
        <span>{s.label}</span>
      </button>
    </li>
  )
}

function SkillStrip({ onSkill }) {
  return (
    <ul className="t-skills">
      {skills.map((s) => (
        <SkillButton key={s.label} s={s} onSkill={onSkill} />
      ))}
    </ul>
  )
}

function Avatar() {
  return (
    <div className="t-avatar">
      {profile.photo ? <img src={profile.photo} alt={profile.name} /> : <span aria-hidden="true">LF</span>}
    </div>
  )
}

/* ---------- ./about (painel principal) ---------- */
export function About({ onOpen, onTab, explored, onSkill }) {
  return (
    <div className="t-dash">
      <div className="t-col">
        <Panel title="user@portfolio">
          <div className="t-user-card">
            <Avatar />
            <div>
              <p className="t-user-name">{profile.fullName}</p>
              <ul className="t-facts">
                <li>
                  <Icon name="user" size={15} /> {profile.age} anos
                </li>
                <li>
                  <Icon name="pin" size={15} /> {profile.city}/MA
                </li>
                <li>
                  <Icon name="cap" size={15} /> Eng. da Computação
                </li>
                <li>
                  <Icon name="code" size={15} /> UI/UX & Front-end
                </li>
                <li>
                  <span className="t-dot" /> Disponível para projetos
                </li>
              </ul>
            </div>
          </div>
        </Panel>
        <Panel title="status.log">
          <ul className="t-log">
            <li>
              [<b>✓</b>] Sistema: <b>Online</b>
            </li>
            <li>
              [<b>✓</b>] Portfólio: <b>Ativo</b>
            </li>
            <li>
              [<b>✓</b>] Projetos: <b>{String(projects.length).padStart(2, '0')}</b>
            </li>
            <li>
              [<b>✓</b>] Certificações: <b>{String(certificates.length).padStart(2, '0')}</b>
            </li>
            <li>
              [<b>✓</b>] Stack: <b>{skills.length} tecnologias</b>
            </li>
          </ul>
          <div className="t-eq" aria-hidden="true">
            {Array.from({ length: 28 }, (_, i) => (
              <i key={i} style={{ animationDelay: `${(i * 137) % 900}ms`, animationDuration: `${700 + ((i * 53) % 600)}ms` }} />
            ))}
          </div>
        </Panel>
      </div>

      <div className="t-col t-col-mid">
        <div className="t-row">
          <Panel title="editor" className="t-grow">
            <CodeEditor />
          </Panel>
          <Panel title="./run --about" className="t-about-run">
            <p className="t-accent t-big">&gt; Sobre mim:</p>
            <p>
              <Typed text={sobre.paragraphs.join(' ')} />
            </p>
          </Panel>
        </div>
        <Panel title="./skills --list" actions={<span className="t-dim t-hint">clique para ver o resumo</span>}>
          <SkillStrip onSkill={onSkill} />
        </Panel>
        <Panel
          title="./projects --featured"
          actions={
            <button className="t-link" onClick={() => onTab('projects')}>
              ver todos ({projects.length}) →
            </button>
          }
        >
          <div className="t-featured">
            {projects.slice(0, 3).map((p) => (
              <ProjectCard key={p.slug} p={p} onOpen={onOpen} compact />
            ))}
          </div>
        </Panel>
      </div>

      <div className="t-col">
        <Panel title="system.monitor">
          <SystemMonitor explored={explored} />
        </Panel>
        <Panel title="quick_links">
          <ul className="t-quick">
            <li>
              <a href={github.href} target="_blank" rel="noreferrer">
                <Brand name="siGithub" size={18} /> GitHub <Icon name="ext" size={13} />
              </a>
            </li>
            <li>
              <a href={`mailto:${profile.email}`}>
                <Icon name="mail" size={18} /> Email
              </a>
            </li>
            <li>
              <button onClick={() => onTab('certifications')}>
                <Icon name="award" size={18} /> Certificados ({certificates.length})
              </button>
            </li>
            <li>
              <button onClick={() => onTab('contact')}>
                <Icon name="send" size={18} /> Mandar mensagem
              </button>
            </li>
          </ul>
        </Panel>
      </div>
    </div>
  )
}

/* ---------- ./projects ---------- */
// Filtro por tag: new Set() tira as repetidas e filter() mostra só os projetos com a tag escolhida.
export function Projects({ onOpen }) {
  const [tag, setTag] = useState('todos')
  const tags = useMemo(() => ['todos', ...new Set(projects.flatMap((p) => p.tags))], [])
  const list = tag === 'todos' ? projects : projects.filter((p) => p.tags.includes(tag))
  return (
    <Panel title={`./projects --filter=${tag.toLowerCase()}`}>
      <div className="t-chips" role="group" aria-label="Filtrar projetos">
        {tags.map((t) => (
          <button key={t} className={t === tag ? 'on' : ''} aria-pressed={t === tag} onClick={() => setTag(t)}>
            {t}
          </button>
        ))}
      </div>
      <p className="t-dim t-count">
        {list.length} resultado{list.length === 1 ? '' : 's'}
      </p>
      <div className="t-grid">
        {list.map((p) => (
          <ProjectCard key={p.slug} p={p} onOpen={onOpen} />
        ))}
      </div>
    </Panel>
  )
}

/* ---------- ./skills ---------- */
// Grupos da aba skills. Os nomes precisam bater com os labels do data.js.
const GROUPS = [
  { name: 'design', desc: 'Interfaces, protótipos e fluxos.', items: ['Figma'] },
  { name: 'front-end', desc: 'Do layout ao componente no ar.', items: ['React', 'JavaScript', 'HTML', 'CSS', 'Tailwind'] },
  { name: 'automação & ia', desc: 'Fluxos que trabalham sozinhos.', items: ['n8n', 'Claude Code'] },
  { name: 'base', desc: 'Lógica, dados e versionamento.', items: ['Python', 'Git'] },
]

export function Skills({ onSkill }) {
  return (
    <div className="t-grid t-grid-2">
      {GROUPS.map((g) => (
        <Panel key={g.name} title={`skills/${g.name.replace(/\s/g, '_')}`}>
          <p className="t-dim">{g.desc}</p>
          <ul className="t-skills t-skills-left">
            {g.items.map((label) => (
              <SkillButton key={label} s={skills.find((x) => x.label === label)} onSkill={onSkill} />
            ))}
          </ul>
        </Panel>
      ))}
    </div>
  )
}

/* ---------- ./certifications ---------- */
// Filtro por área. Clicar num certificado chama onView(i) e o TerminalApp abre o CertViewer.
export function Certifications({ onView }) {
  const [area, setArea] = useState('todas')
  const areas = ['todas', ...new Set(certificates.map((c) => c.area))]
  return (
    <Panel title={`./certifications --area=${area.toLowerCase()}`}>
      <div className="t-chips" role="group" aria-label="Filtrar certificados">
        {areas.map((a) => (
          <button key={a} className={a === area ? 'on' : ''} aria-pressed={a === area} onClick={() => setArea(a)}>
            {a}
          </button>
        ))}
      </div>
      <div className="t-certs">
        {certificates.map((c, i) =>
          area === 'todas' || c.area === area ? (
            <button key={c.code} className="t-cert" onClick={() => onView(i)}>
              <span className="t-cert-img">
                <img src={c.img} alt="" loading="lazy" />
                <span className="t-cert-zoom">
                  <Icon name="ext" size={16} /> abrir
                </span>
              </span>
              <span className="t-cert-ok">[ OK ] {c.area}</span>
              <span className="t-cert-name">{c.name}</span>
              <span className="t-dim">
                {c.org} · {c.date}
              </span>
            </button>
          ) : null,
        )}
      </div>
    </Panel>
  )
}

/* ---------- ./education ---------- */
export function Education({ onTab }) {
  return (
    <Panel title="./education --timeline">
      <ol className="t-timeline">
        <li>
          <span className="t-when">em andamento</span>
          <h3>Engenharia da Computação</h3>
          <p>Universidade Ceuma · São Luís, MA</p>
          <p className="t-dim">Onde nasceram a Clínica-Escola, a PokéReact e os outros projetos da faculdade.</p>
        </li>
        <li>
          <span className="t-when">dez 2026</span>
          <h3>{certificates.length} cursos na Coursera</h3>
          <p>USP, Google, Meta, IBM, UC Davis, Scrimba e University of Michigan</p>
          <p className="t-dim">UX/UI, Figma, React, JavaScript, Tailwind e Python.</p>
          <button className="t-link" onClick={() => onTab('certifications')}>
            ver certificados →
          </button>
        </li>
      </ol>
    </Panel>
  )
}

/* ---------- ./contact ---------- */
// Contato sem servidor: o formulário monta um link mailto: e abre o app de email da pessoa.
export function Contact() {
  const [copied, setCopied] = useState(false)
  const [nome, setNome] = useState('')
  const [msg, setMsg] = useState('')

  // Copia o email (navigator.clipboard). Se o navegador bloquear, cai no catch e abre o email.
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  // encodeURIComponent deixa o texto seguro para ir dentro do link (espaços, acentos...).
  const send = (e) => {
    e.preventDefault()
    const subject = encodeURIComponent(`Contato pelo portfólio${nome ? ` — ${nome}` : ''}`)
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${encodeURIComponent(msg)}`
  }

  return (
    <div className="t-grid t-grid-2">
      <Panel title="./contact --send">
        <form className="t-form" onSubmit={send}>
          <label>
            <span>nome:</span>
            <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="seu nome" autoComplete="name" />
          </label>
          <label>
            <span>mensagem:</span>
            <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={5} placeholder="Olá, Luiz! Quero conversar sobre..." required />
          </label>
          <button className="t-btn t-btn-solid" type="submit">
            <Icon name="send" size={16} /> enviar pelo email
          </button>
        </form>
      </Panel>
      <Panel title="contatos">
        <ul className="t-quick">
          <li>
            <button onClick={copy}>
              <Icon name={copied ? 'check' : 'copy'} size={18} /> {copied ? 'email copiado!' : profile.email}
            </button>
          </li>
          <li>
            <a href={github.href} target="_blank" rel="noreferrer">
              <Brand name="siGithub" size={18} /> {github.href.replace(/^https?:\/\//, '')} <Icon name="ext" size={13} />
            </a>
          </li>
          <li>
            <span className="t-quick-static">
              <Icon name="pin" size={18} /> {profile.city}, MA · Brasil
            </span>
          </li>
        </ul>
      </Panel>
    </div>
  )
}
