import { useEffect, useState } from 'react'
import { profile, projects } from '../data'
import { Brand, Icon } from './icons'

// Editor de código fake com abas de arquivo. O conteúdo é sobre o Luiz (dados reais do data.js).
const FILES = [
  {
    name: 'main.py',
    icon: 'siPython',
    lines: [
      '# -*- coding: utf-8 -*-',
      'class Desenvolvedor:',
      '    def __init__(self):',
      `        self.nome = "${profile.name}"`,
      '        self.curso = "Engenharia da Computação"',
      `        self.cidade = "${profile.city}, MA"`,
      '        self.foco = ["UI/UX", "Front-end", "Automação", "IA"]',
      '',
      '    def objetivo(self):',
      '        return "Ir da ideia ao protótipo rápido."',
    ],
  },
  {
    name: 'portfolio.tsx',
    icon: 'siReact',
    lines: [
      "import { Figma, React, n8n } from './stack'",
      '',
      'export default function Portfolio() {',
      `  const projetos = ${projects.length}`,
      '  return (',
      '    <Terminal user="luizfelipe">',
      '      <Design tool="Figma" />',
      '      <Code lib="React" css="Tailwind" />',
      '      <Projetos total={projetos} />',
      '    </Terminal>',
      '  )',
      '}',
    ],
  },
  {
    name: 'README.md',
    icon: null,
    lines: [
      `# ${profile.name}`,
      '',
      '> UI/UX designer e dev front-end em São Luís, MA.',
      '',
      '## Como eu trabalho',
      '- Desenho a interface no Figma',
      '- Construo em React + Tailwind',
      '- Automatizo com n8n e IA',
      '',
      '## Contato',
      `- ${profile.email}`,
    ],
  },
]

// Regex do destaque de cores. Cada parte entre ( ) acha um tipo: comentário, texto, palavra-chave, tag e número.
const KW = /\b(class|def|return|self|import|from|export|default|function|const|let|in)\b/
const TOKEN = /(#[^\n]*$|\/\/[^\n]*$)|("[^"]*"|'[^']*')|\b(class|def|return|self|import|from|export|default|function|const|let)\b|(<\/?[A-Za-z]+|\/?>)|(\b\d+\b)/g

// Pinta a linha: acha cada pedaço com a regex e embrulha num <span> com a classe da cor (tk-kw, tk-str...).
function highlight(line, md) {
  if (md) {
    if (line.startsWith('#')) return <span className="tk-kw">{line}</span>
    if (line.startsWith('>')) return <span className="tk-com">{line}</span>
    if (line.startsWith('-')) return (
      <>
        <span className="tk-tag">-</span>
        {line.slice(1)}
      </>
    )
    return line
  }
  const out = []
  let last = 0
  line.replace(TOKEN, (m, com, str, kw, tag, num, i) => {
    if (i > last) out.push(line.slice(last, i))
    const cls = com ? 'tk-com' : str ? 'tk-str' : kw && KW.test(kw) ? 'tk-kw' : tag ? 'tk-tag' : 'tk-num'
    out.push(
      <span key={i} className={cls}>
        {m}
      </span>,
    )
    last = i + m.length
    return m
  })
  if (last < line.length) out.push(line.slice(last))
  return out
}

export default function CodeEditor() {
  const [active, setActive] = useState(0)
  const [shown, setShown] = useState(0)
  const file = FILES[active]

  // Ao trocar de arquivo, as linhas aparecem uma a uma.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setShown(file.lines.length)
      return
    }
    setShown(0)
    let n = 0
    const t = setInterval(() => {
      n += 1
      setShown(n)
      if (n >= file.lines.length) clearInterval(t)
    }, 45)
    return () => clearInterval(t)
  }, [file])

  return (
    <div className="t-editor">
      <div className="t-editor-tabs" role="tablist" aria-label="Arquivos">
        {FILES.map((f, i) => (
          <button key={f.name} role="tab" aria-selected={i === active} className={i === active ? 'on' : ''} onClick={() => setActive(i)}>
            {f.icon ? <Brand name={f.icon} size={14} /> : <Icon name="file" size={14} />}
            {f.name}
          </button>
        ))}
      </div>
      <pre className="t-code" role="tabpanel" aria-label={file.name}>
        {file.lines.slice(0, shown).map((l, i) => (
          <div key={`${file.name}${i}`} className="t-code-line">
            <span className="t-ln">{i + 1}</span>
            <code>{highlight(l, file.name.endsWith('.md'))}</code>
          </div>
        ))}
        {shown < file.lines.length && <span className="t-caret" />}
      </pre>
    </div>
  )
}
