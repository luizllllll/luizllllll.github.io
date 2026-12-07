import { useEffect, useRef } from 'react'
import { createParticleScene } from '../scene/particles'
import { profile } from '../data'

export default function ParticleCanvas() {
  const ref = useRef(null)
  useEffect(() => createParticleScene(ref.current, { text: profile.heroText }), [])
  return <canvas id="bg" ref={ref} aria-hidden="true" />
}
