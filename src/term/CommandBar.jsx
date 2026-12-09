import { useEffect, useRef, useState } from 'react'
import { certificates, profile, projects, skills } from '../data'
import { Icon } from './icons'
import { RAIN_DEFAULT } from './rain'

export const PROMPT = 'luizfelipe@portfolio:~$'

// Barra de comando no rodapé. "/" foca, ↑/↓ histórico, Tab completa.
export default function CommandBar({ tabs, log, setLog, onTab, onOpen, onCert, onSkill, rain, setRain }) {
  const [value, setValue] = useState('')
  const [hist, setHist] = useState([])
  const [hi, setHi] = useState(-1)
  const [open, setOpen] = useState(false)
  const input = useRef(null)
  const out = useRef(null)

  // Lista usada pelo autocompletar (tecla Tab).
  const commands = [...tabs.map((t) => `./${t.id}`), 'help', 'ls', 'whoami', 'open', 'cert', 'github', 'email', 'date', 'clear', 'matrix', 'man']

  // Atalho: apertar "/" em qualquer lugar da página foca a linha de comando.
  useEffect(() => {
    const onKey = (e) => {
      const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName)
      if (e.key === '/' && !typing) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Mostra a saída por alguns segundos sempre que chega uma linha nova.
  useEffect(() => {
    if (!log.length) return
    setOpen(true)
    if (out.current) out.current.scrollTop = out.current.scrollHeight
    const t = setTimeout(() => {
      if (document.activeElement !== input.current) setOpen(false)
    }, 6000)
    return () => clearTimeout(t)
  }, [log])

  // Escreve uma resposta na tela. slice(-30) guarda só as 30 últimas para não acumular.
  const print = (cmd, lines) => setLog((l) => [...l.slice(-30), { cmd, lines }])

  // Executa o comando digitado, passo a passo:
  // 1) limpa o texto   2) separa nome e argumentos ("open 2" -> "open" + ["2"])
  // 3) se for nome de aba, abre a aba   4) senão, o switch decide o que fazer
  const run = (raw) => {
    const cmd = raw.trim()
    if (!cmd) return
    setHist((h) => [...h, cmd])
    setHi(-1)
    const [name, ...args] = cmd.split(/\s+/)
    const word = name.replace(/^(\.\/|cd\s*)/, '').toLowerCase()
    const tab = tabs.find((t) => t.id === word || t.alias?.includes(word))

    if (name.toLowerCase() === 'cd' && args[0]) return run(args[0])
    if (tab) {
      onTab(tab.id, true)
      return print(cmd, [`abrindo ${tab.id}...`])
    }
    // switch = um "se" com várias opções. Cada case é um comando.
    switch (word) {
      case 'help':
        return print(cmd, [
          'comandos:',
          `  ${tabs.map((t) => `./${t.id}`).join('  ')}`,
          '  ls              lista as seções',
          '  open <n>        abre o projeto n (1-' + projects.length + ')',
          '  cert <n>        mostra o certificado n (1-' + certificates.length + ')',
          '  man <skill>     resumo de uma habilidade (ex: man react)',
          '  matrix          ajusta o fundo (matrix help)',
          '  whoami · github · email · date · clear',
          'atalhos: "/" foca aqui · ↑↓ histórico · Tab completa',
        ])
      case 'ls':
        return print(cmd, [tabs.map((t) => `${t.id}/`).join('  ')])
      case 'whoami':
        return print(cmd, [`${profile.fullName} · UI/UX & Front-end · ${profile.city}/MA`])
      case 'date':
        return print(cmd, [new Date().toLocaleString('pt-BR', { timeZone: profile.timeZone })])
      case 'github': {
        const gh = profile.links.find((l) => l.label === 'GitHub')
        window.open(gh.href, '_blank', 'noreferrer')
        return print(cmd, [`abrindo ${gh.href}`])
      }
      case 'email':
        window.location.href = `mailto:${profile.email}`
        return print(cmd, [`abrindo email para ${profile.email}`])
      case 'open': {
        const n = Number(args[0])
        const p = projects[n - 1] ?? projects.find((x) => x.slug === args[0])
        if (!p) return print(cmd, ['uso: open <número>', ...projects.map((x, i) => `  ${i + 1}  ${x.titleBold}`)])
        onOpen(p.slug)
        return print(cmd, [`abrindo ${p.titleBold}...`])
      }
      case 'cert': {
        const n = Number(args[0])
        if (!certificates[n - 1]) return print(cmd, ['uso: cert <número>', ...certificates.map((c, i) => `  ${i + 1}  ${c.name}`)])
        onCert(n - 1)
        return print(cmd, [`abrindo ${certificates[n - 1].name}...`])
      }
      case 'man': {
        const q = args.join(' ').toLowerCase().replace(/-/g, ' ')
        const s = skills.find((x) => x.label.toLowerCase() === q)
        if (!s) return print(cmd, ['uso: man <skill>', `  ${skills.map((x) => x.label.toLowerCase().replace(/\s+/g, '-')).join('  ')}`])
        onSkill(s.label)
        return print(cmd, [`abrindo manual de ${s.label}...`])
      }
      case 'matrix':
        return print(cmd, matrix(args))
      case 'clear':
        return setLog([])
      // Easter egg :)
      case 'sudo':
        return print(cmd, ['permissão negada: aqui só o Luiz tem root ;)'])
      default:
        return print(cmd, [`comando não encontrado: ${name}. digite "help".`])
    }
  }

  // matrix speed 2 · matrix density 0.5 · matrix intensity 0.15 · matrix color #00e5ff · matrix on|off|reset
  const matrix = ([key, val]) => {
    // Mínimo e máximo de cada opção. Math.min/Math.max seguram o valor dentro do limite.
    const LIMITS = { speed: [0.1, 4], density: [0.2, 3], intensity: [0.02, 0.4] }
    if (!key || key === 'help' || key === 'status')
      return [
        `status: ${rain.on ? 'on' : 'off'} · speed ${rain.speed} · density ${rain.density} · intensity ${rain.intensity} · color ${rain.color}`,
        'uso: matrix speed <0.1-4> | density <0.2-3> | intensity <0.02-0.4> | color <#hex> | on | off | reset',
      ]
    if (key === 'on' || key === 'off') {
      setRain((r) => ({ ...r, on: key === 'on' }))
      return [`fundo ${key === 'on' ? 'ligado' : 'desligado'}`]
    }
    if (key === 'reset') {
      setRain(RAIN_DEFAULT)
      return ['fundo voltou ao padrão']
    }
    if (key === 'color') {
      if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(val ?? '')) return ['uso: matrix color #00ff41']
      setRain((r) => ({ ...r, color: val, on: true }))
      return [`cor: ${val}`]
    }
    const lim = LIMITS[key]
    const n = Number(val)
    if (!lim || !Number.isFinite(n)) return [`opção inválida: ${key}. digite "matrix help".`]
    const v = Math.min(lim[1], Math.max(lim[0], n))
    setRain((r) => ({ ...r, [key]: v, on: true }))
    return [`${key}: ${v}`]
  }

  // Teclas especiais no campo: ↑/↓ anda no histórico, Tab completa, Esc fecha.
  const onKeyDown = (e) => {
    if (e.key === 'ArrowUp' && hist.length) {
      e.preventDefault()
      const i = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1)
      setHi(i)
      setValue(hist[i])
    } else if (e.key === 'ArrowDown' && hi >= 0) {
      e.preventDefault()
      const i = hi + 1
      setHi(i >= hist.length ? -1 : i)
      setValue(i >= hist.length ? '' : hist[i])
    } else if (e.key === 'Tab' && value) {
      const match = commands.find((c) => c.startsWith(value.trim()))
      if (match) {
        e.preventDefault()
        setValue(match + ' ')
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
      input.current.blur()
    }
  }

  return (
    <div className="t-cmdbar">
      {open && log.length > 0 && (
        <div className="t-cmdout" ref={out} aria-live="polite">
          {log.map((entry, i) => (
            <div key={i}>
              <p>
                <span className="t-accent">{PROMPT}</span> {entry.cmd}
              </p>
              {entry.lines.map((l, j) => (
                <p key={j} className="t-dim t-pre">
                  {l}
                </p>
              ))}
            </div>
          ))}
        </div>
      )}
      {/* Apertar Enter dispara o onSubmit -> run() executa o comando. */}
      <form
        className="t-cmdform"
        onSubmit={(e) => {
          e.preventDefault()
          run(value)
          setValue('')
        }}
      >
        <label htmlFor="cmd" className="t-accent t-cmd-prompt">
          {PROMPT}
        </label>
        <input
          id="cmd"
          ref={input}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => log.length && setOpen(true)}
          placeholder='Digite um comando (ex: ./projects, cert 2, help) — atalho "/"'
          autoComplete="off"
          spellCheck="false"
        />
        <button className="t-btn t-btn-solid" type="submit" aria-label="Executar comando">
          <Icon name="send" size={18} />
        </button>
      </form>
    </div>
  )
}
