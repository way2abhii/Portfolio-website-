import { useMemo, useRef } from 'react'
import { gsap, useGSAP, reduced } from '../lib/gsap'
import { webGeometry, webPaths } from '../lib/web'

const S = 200
const CORNERS = {
  tl: { cx: 0, cy: 0, start: 0 },
  tr: { cx: S, cy: 0, start: Math.PI / 2 },
  br: { cx: S, cy: S, start: Math.PI },
  bl: { cx: 0, cy: S, start: -Math.PI / 2 },
}

/**
 * A cobweb strung across a corner of its section. It spins itself the first
 * time it scrolls into view (pass animate={false} to drive it yourself).
 */
export default function WebCorner({ corner = 'tl', spokes = 7, rings = 8, seed = 3, className = '', animate = true }) {
  const ref = useRef(null)
  const web = useMemo(() => {
    const c = CORNERS[corner]
    return webPaths(webGeometry({ cx: c.cx, cy: c.cy, r: S, spokes, rings, start: c.start, sweep: Math.PI / 2, sag: 0.2, jitter: 0.5, seed }))
  }, [corner, spokes, rings, seed])

  useGSAP(
    () => {
      if (!animate || reduced()) return
      const q = gsap.utils.selector(ref)
      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true } })
      tl.fromTo(q('.webc__spoke'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, stagger: 0.05, ease: 'power2.out' })
        .fromTo(q('.webc__ring'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, stagger: 0.08, ease: 'power1.inOut' }, 0.35)
    },
    { scope: ref, dependencies: [animate] },
  )

  return (
    <svg ref={ref} className={`webc webc--${corner} ${className}`} viewBox={`0 0 ${S} ${S}`} aria-hidden="true">
      {web.spokes.map((d, i) => <path key={`s${i}`} className="webc__spoke" d={d} pathLength="1" />)}
      {web.rings.map((d, i) => <path key={`r${i}`} className="webc__ring" d={d} pathLength="1" />)}
    </svg>
  )
}
