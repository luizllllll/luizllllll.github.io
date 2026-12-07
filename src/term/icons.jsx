import { siClaude, siCss, siFigma, siGit, siGithub, siHtml5, siJavascript, siN8n, siPython, siReact, siTailwindcss } from 'simple-icons'

// Ícones de marcas (simple-icons). Só os usados entram no bundle.
const BRANDS = { siClaude, siCss, siFigma, siGit, siGithub, siHtml5, siJavascript, siN8n, siPython, siReact, siTailwindcss }

export function Brand({ name, size = 30 }) {
  const icon = BRANDS[name]
  if (!icon) return null
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d={icon.path} />
    </svg>
  )
}

// Ícones de linha desenhados à mão.
const PATHS = {
  terminal: 'M4 6l6 6-6 6M12 18h8',
  home: 'M3 11l9-8 9 8M5 9v12h14V9M10 21v-6h4v6',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5',
  award: 'M12 15a6 6 0 100-12 6 6 0 000 12zM8.5 14l-1.5 8 5-3 5 3-1.5-8',
  cap: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6',
  mail: 'M2 5h20v14H2zM2 6l10 7 10-7',
  pin: 'M12 22s7-7.5 7-13a7 7 0 10-14 0c0 5.5 7 13 7 13zM12 11.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5',
  calendar: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',
  user: 'M12 12a4.5 4.5 0 100-9 4.5 4.5 0 000 9zM3.5 21c1.5-4 5-6 8.5-6s7 2 8.5 6',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z',
  file: 'M14 2H6v20h12V6zM14 2v4h4M9 13h6M9 17h6',
  ext: 'M14 3h7v7M21 3l-9 9M19 14v7H3V5h7',
  x: 'M6 6l12 12M18 6L6 18',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  copy: 'M8 8h13v13H8zM16 8V3H3v13h5',
  check: 'M4 12l5 5L20 6',
  cube: 'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
  chat: 'M4 5h16v11H9l-5 4zM8 10h.01M12 10h.01M16 10h.01',
  clinic: 'M3 4h18v17H3zM3 9h18M8 2v4M16 2v4M12 12v6M9 15h6',
  ball: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h6M15 12h6M12 15a3 3 0 100-6 3 3 0 000 6',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17.5h7M17.5 14v7',
  screen: 'M2 4h20v16H2zM6 9l3 3-3 3M12 15h6',
}

export function Icon({ name, size = 20, stroke = 1.8 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name] ?? PATHS.terminal} />
    </svg>
  )
}

export const PROJECT_ICON = {
  'automacao-n8n': 'chat',
  'clinica-escola': 'clinic',
  pokereact: 'ball',
  'biblioteca-componentes': 'grid',
  'calculadora-ci-cd': 'screen',
}
