import Media from './Media'

// Texto escuro em capas claras e vice-versa.
function inkFor(hex) {
  const n = parseInt(hex.slice(1), 16)
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return lum > 0.6 ? '#101010' : '#ffffff'
}

// Miniatura do projeto: mídia se houver, senão um bloco colorido com o nome.
export default function Thumb({ project, className = 'thumb' }) {
  if (project.cover) {
    return (
      <div className={className}>
        <Media src={project.cover} alt={project.titleBold} />
      </div>
    )
  }
  return (
    <div className={`${className} thumb-color`} style={{ background: project.color, color: inkFor(project.color) }}>
      <span>{project.titleBold}</span>
    </div>
  )
}
