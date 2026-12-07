import { useEffect, useState } from 'react'

function format(timeZone) {
  const now = new Date()
  const day = now.toLocaleDateString('pt-BR', { weekday: 'short', timeZone }).replace('.', '')
  const time = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone })
  return `${day} ${time}`
}

export default function Clock({ city, timeZone }) {
  const [text, setText] = useState(() => format(timeZone))

  useEffect(() => {
    const id = setInterval(() => setText(format(timeZone)), 1000)
    return () => clearInterval(id)
  }, [timeZone])

  return (
    <span className="clock">
      <span className="clock-dot" aria-hidden="true" />
      {city} · {text}
    </span>
  )
}
