import { certificates, projects } from '../data'

// Acha projetos e certificados que citam a skill (pelas palavras em skill.match),
// para não precisar manter essa lista à mão.
const norm = (t) => t.toLowerCase()
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')

export function skillLinks(skill) {
  // Monta uma regex com as palavras da skill. Ex.: React -> procura "react" como palavra inteira.
  // (^|[^a-z0-9]) e (?![a-z0-9]) evitam achar a palavra no meio de outra.
  const re = new RegExp(`(^|[^a-z0-9])(${skill.match.map((m) => esc(m.trim())).join('|')})(?![a-z0-9])`, 'i')
  const inProjects = projects.filter((p) =>
    re.test(norm([p.titleBold, p.titleSerif, p.role, p.shortDesc, ...p.tags, ...p.fullDesc].join(' '))),
  )
  const inCerts = certificates.map((c, i) => ({ ...c, i })).filter((c) => re.test(norm(c.name)))
  return { projects: inProjects, certs: inCerts }
}
