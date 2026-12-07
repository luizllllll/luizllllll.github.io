// Mostra vídeo, imagem ou um placeholder quando ainda não há mídia.
export default function Media({ src, alt = '', label = 'Sua mídia aqui' }) {
  if (!src) {
    return (
      <div className="media media-empty">
        <span>{label}</span>
      </div>
    )
  }
  if (/\.(webm|mp4|mov)$/i.test(src)) {
    return <video className="media" src={src} autoPlay muted loop playsInline preload="metadata" />
  }
  return <img className="media" src={src} alt={alt} loading="lazy" />
}
