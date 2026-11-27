import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { velocity } from '../lib/lenis'

/** Infinite marquee whose speed and direction follow scroll velocity. */
export default function Marquee({ children, speed = 60, className = '', reverse = false }) {
  const ref = useRef(null)

  useGSAP(
    () => {
      const track = ref.current.querySelector('.marquee__track')
      let x = 0
      let dir = reverse ? -1 : 1
      const tick = (_, delta) => {
        const v = velocity()
        if (Math.abs(v) > 0.4) dir = Math.sign(v) * (reverse ? -1 : 1)
        const boost = 1 + Math.min(Math.abs(v) * 0.12, 6)
        x -= (speed * dir * boost * delta) / 1000
        const half = track.scrollWidth / 2
        if (x <= -half) x += half
        if (x > 0) x -= half
        gsap.set(track, { x, skewX: gsap.utils.clamp(-8, 8, -v * 0.35) })
      }
      gsap.ticker.add(tick)
      return () => gsap.ticker.remove(tick)
    },
    { scope: ref },
  )

  return (
    <div className={`marquee ${className}`} ref={ref}>
      <div className="marquee__track">
        <div className="marquee__group">{children}</div>
        <div className="marquee__group" aria-hidden="true">{children}</div>
      </div>
    </div>
  )
}
