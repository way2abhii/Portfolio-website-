import { useEffect, useRef } from 'react'
import { gsap, isTouch } from '../lib/gsap'

// Spider-sense: zig-zag tingles flaring out around the top of the ring.
const SENSE = (() => {
  let d = ''
  for (let i = 0; i < 7; i++) {
    const a = ((-165 + i * 25) * Math.PI) / 180
    const pts = []
    for (let k = 0; k <= 4; k++) {
      const r = 34 + k * 3.4
      const off = k && k < 4 ? (k % 2 ? 2.6 : -2.6) : 0
      pts.push(`${(50 + Math.cos(a) * r - Math.sin(a) * off).toFixed(1)} ${(50 + Math.sin(a) * r + Math.cos(a) * off).toFixed(1)}`)
    }
    d += `M${pts.join('L')}`
  }
  return d
})()

/**
 * Two-body cursor: an instant dot (difference blend) and a trailing ring
 * that morphs into a labelled lens over any [data-cursor="Label"] element.
 * Over anything clickable, its spider-sense starts tingling.
 */
export default function Cursor() {
  const ring = useRef(null)
  const dot = useRef(null)
  const label = useRef(null)

  useEffect(() => {
    if (isTouch()) return
    document.documentElement.classList.add('has-cursor')
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.55, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.55, ease: 'power3' })
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.08, ease: 'power3' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.08, ease: 'power3' })
    let state = ''

    const setState = (next, text = '') => {
      if (next === state && label.current.textContent === text) return
      state = next
      ring.current.dataset.state = next
      label.current.textContent = text
    }
    const move = (e) => {
      rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY)
      gsap.to([ring.current, dot.current], { autoAlpha: 1, duration: 0.3, overwrite: 'auto' })
    }
    const over = (e) => {
      const t = e.target.closest?.('[data-cursor]')
      if (t) return setState('label', t.dataset.cursor)
      if (e.target.closest?.('a, button, [role="button"], label, select, summary')) return setState('link')
      if (e.target.closest?.('input, textarea')) return setState('text')
      setState('')
    }
    const down = () => gsap.to(ring.current, { scale: 0.82, duration: 0.25 })
    const up = () => gsap.to(ring.current, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    const leave = () => gsap.to([ring.current, dot.current], { autoAlpha: 0, duration: 0.3 })

    window.addEventListener('mousemove', move)
    document.addEventListener('mouseover', over)
    window.addEventListener('mousedown', down)
    window.addEventListener('mouseup', up)
    document.addEventListener('mouseleave', leave)
    return () => {
      window.removeEventListener('mousemove', move)
      document.removeEventListener('mouseover', over)
      window.removeEventListener('mousedown', down)
      window.removeEventListener('mouseup', up)
      document.removeEventListener('mouseleave', leave)
    }
  }, [])

  return (
    <>
      <div className="cursor-ring" ref={ring} aria-hidden="true">
        <svg className="cursor-sense" viewBox="0 0 100 100">
          <path d={SENSE} />
        </svg>
        <span className="cursor-ring__label" ref={label} />
      </div>
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
    </>
  )
}
