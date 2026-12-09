import { useCallback, useEffect, useRef, useState } from 'react'
import { certificates, profile, projects } from './data'
import ProjectDetail from './components/ProjectDetail'
import MatrixRain from './components/MatrixRain'
import { Icon } from './term/icons'
import { About, Certifications, Contact, Education, Projects, Skills } from './term/Tabs'
import CertViewer from './term/CertViewer'
import CommandBar from './term/CommandBar'
import SkillInfo from './term/SkillInfo'
import { RAIN_DEFAULT } from './term/rain'

// Portfólio no estilo "dashboard de terminal". A versão antiga (partículas) está em AppParticulas.jsx.

// Lista das abas. Quer uma aba nova? É só adicionar um item aqui.
// alias = outros nomes que funcionam na linha de comando (ex.: "projetos" abre projects).
const TABS = [
  { id: 'about', icon: 'home', alias: ['home', 'sobre'] },
  { id: 'projects', icon: 'code', alias: ['projetos'] },
  { id: 'skills', icon: 'layers', alias: ['habilidades', 'stack'] },
  { id: 'certifications', icon: 'award', alias: ['certificados', 'certs'] },
  { id: 'education', icon: 'cap', alias: ['formacao', 'educacao'] },
  { id: 'contact', icon: 'mail', alias: ['contato'] },
]

// Lê o # da URL e descobre o que abrir:
//   #/projects          -> aba projects
//   #/trabalho/pokereact -> abre o projeto PokéReact
function readHash() {
  const h = window.location.hash
  const proj = h.match(/^#\/trabalho\/(.+)$/)
  if (proj) return { slug: decodeURIComponent(proj[1]) }
  const tab = h.match(/^#\/(\w+)$/)
  return { tab: TABS.some((t) => t.id === tab?.[1]) ? tab[1] : null }
}

// Hook próprio do relógio: atualiza a hora a cada 1s (setInterval)
// e desliga o timer quando sai da tela (clearInterval, no return).
function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  // sv-SE dá o formato AAAA-MM-DD HH:MM:SS
  return now.toLocaleString('sv-SE', { timeZone: profile.timeZone })
}

// O "cérebro" do site: guarda o estado e decide o que aparece na tela.
export default function TerminalApp() {
  // useState = a memória do componente. Mudou o valor? O React redesenha a tela sozinho.
  // Cada linha abaixo é uma coisa que o site precisa lembrar (aba, projeto, certificado aberto...).
  const [tab, setTab] = useState(() => readHash().tab ?? 'about')
  const [slug, setSlug] = useState(() => readHash().slug ?? null)
  const [cert, setCert] = useState(null)
  const [skill, setSkill] = useState(null)
  const [visited, setVisited] = useState(() => new Set([readHash().tab ?? 'about']))
  const [log, setLog] = useState([])
  const [rain, setRain] = useState(RAIN_DEFAULT)
  const tabRefs = useRef({})
  const now = useNow()

  // Escuta quando o # da URL muda (ex.: botão VOLTAR do navegador) e atualiza a tela.
  useEffect(() => {
    const onHash = () => {
      const h = readHash()
      setSlug(h.slug ?? null)
      if (h.tab) setTab(h.tab)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Troca de aba: muda o estado, marca como visitada e atualiza o # da URL.
  // useCallback = guarda a mesma função entre renderizações (não recria à toa).
  const goTab = useCallback((id, fromCommand) => {
    setTab(id)
    setVisited((v) => new Set(v).add(id))
    history.replaceState(null, '', `#/${id}`)
    if (!fromCommand) setLog((l) => [...l.slice(-30), { cmd: `./${id}`, lines: [] }])
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Abrir projeto = só mudar o # da URL. O listener de hashchange lá em cima faz o resto.
  const openProject = useCallback((s) => {
    window.location.hash = `/trabalho/${s}`
  }, [])
  const closeProject = useCallback(() => {
    history.pushState(null, '', `#/${tab}`)
    setSlug(null)
  }, [tab])

  // Setas ←/→ dentro da barra de abas trocam de aba (padrão de acessibilidade para tabs).
  const onTabKey = (e) => {
    const i = TABS.findIndex((t) => t.id === tab)
    let j = null
    if (e.key === 'ArrowRight') j = (i + 1) % TABS.length
    if (e.key === 'ArrowLeft') j = (i - 1 + TABS.length) % TABS.length
    if (e.key === 'Home') j = 0
    if (e.key === 'End') j = TABS.length - 1
    if (j === null) return
    e.preventDefault()
    goTab(TABS[j].id)
    tabRefs.current[TABS[j].id]?.focus()
  }

  // % explorado = abas visitadas ÷ total de abas × 100 (aparece no system.monitor).
  const explored = Math.round((visited.size / TABS.length) * 100)

  return (
    <>
      {/* && funciona como "se": se o fundo estiver ligado, desenha o MatrixRain. */}
      {rain.on && <MatrixRain speed={rain.speed} density={rain.density} intensity={rain.intensity} color={rain.color} />}
      <div className="t-app">
        <header className="t-titlebar">
          <span className="t-title">
            <Icon name="terminal" size={18} /> portfolio@luizfelipe:~
          </span>
          <span className="t-titlebar-info">
            <span className="t-online">
              <span className="t-dot" /> online
            </span>
            <span>
              <Icon name="pin" size={16} /> SLZ/MA
            </span>
            <span className="t-clock">
              <Icon name="calendar" size={16} /> {now}
            </span>
          </span>
        </header>

        <div className="t-hero">
          <div className="t-hero-main">
            <span className="t-bracket" aria-hidden="true">
              <Icon name="code" size={42} stroke={2} />
            </span>
            <div>
              <h1 className="t-name">
                {profile.name}
                <span className="t-underscore" aria-hidden="true">
                  _
                </span>
              </h1>
              <p className="t-sub">Engenharia da Computação &amp; Front-end</p>
              <p className="t-pills">
                <span>UI/UX</span>
                <span>Front-end</span>
                <span>Automação</span>
                <span>IA</span>
              </p>
            </div>
          </div>
          <aside className="t-sysinfo" aria-label="Resumo">
            <h2>
              &gt; SYSTEM_INFO <Icon name="cube" size={20} />
            </h2>
            <dl>
              <dt>Usuário:</dt>
              <dd>{profile.name}</dd>
              <dt>Curso:</dt>
              <dd>Eng. da Computação</dd>
              <dt>Local:</dt>
              <dd>{profile.city}/MA</dd>
              <dt>Status:</dt>
              <dd className="t-blinktext">Desenvolvendo...</dd>
            </dl>
          </aside>
        </div>

        {/* As abas. role e aria-* avisam o leitor de tela que isto é um conjunto de abas. */}
        <nav className="t-tabs" role="tablist" aria-label="Seções" onKeyDown={onTabKey}>
          {/* .map() transforma a lista TABS em botões: um botão por aba. */}
          {TABS.map((t) => (
            <button
              key={t.id}
              ref={(el) => (tabRefs.current[t.id] = el)}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="t-tabpanel"
              tabIndex={tab === t.id ? 0 : -1}
              className={tab === t.id ? 'on' : ''}
              onClick={() => goTab(t.id)}
            >
              <span className="t-tab-inner">
                <Icon name={t.icon} size={18} />
                ./{t.id}
                {t.id === 'projects' && <sup>{projects.length}</sup>}
                {t.id === 'certifications' && <sup>{certificates.length}</sup>}
              </span>
            </button>
          ))}
        </nav>

        {/* key={tab}: trocou de aba, o React recria o conteúdo e a animação de entrada roda de novo. */}
        <main id="t-tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="t-content" key={tab}>
          {/* Só a aba ativa aparece na tela. */}
          {tab === 'about' && <About onOpen={openProject} onTab={goTab} explored={explored} onSkill={setSkill} />}
          {tab === 'projects' && <Projects onOpen={openProject} />}
          {tab === 'skills' && <Skills onSkill={setSkill} />}
          {tab === 'certifications' && <Certifications onView={setCert} />}
          {tab === 'education' && <Education onTab={goTab} />}
          {tab === 'contact' && <Contact />}
        </main>

        <CommandBar tabs={TABS} log={log} setLog={setLog} rain={rain} setRain={setRain} onTab={goTab} onOpen={openProject} onCert={setCert} onSkill={setSkill} />
      </div>

      {/* Janelas por cima (modais): só aparecem quando tem algo selecionado. */}
      {skill && (
        <SkillInfo
          label={skill}
          onChange={setSkill}
          onClose={() => setSkill(null)}
          onOpen={(s) => {
            setSkill(null)
            openProject(s)
          }}
          onCert={(i) => {
            setSkill(null)
            setCert(i)
          }}
        />
      )}
      {cert !== null && <CertViewer index={cert} onChange={setCert} onClose={() => setCert(null)} />}
      {slug && <ProjectDetail slug={slug} onClose={closeProject} onOpen={openProject} />}
    </>
  )
}
