export function Arrow({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 12L12 4M5 4h7v7" />
    </svg>
  )
}

// Marca: círculo com uma estrela de 8 pontas dentro.
const star = Array.from({ length: 16 }, (_, i) => {
  const r = i % 2 ? 3.5 : 9
  const a = (i * Math.PI) / 8 - Math.PI / 2
  return `${(20 + r * Math.cos(a)).toFixed(2)},${(20 + r * Math.sin(a)).toFixed(2)}`
}).join(' ')

export function Mark() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="18.5" fill="none" stroke="#fff" strokeWidth="1.6" />
      <polygon points={star} fill="#c8ff01" />
    </svg>
  )
}
