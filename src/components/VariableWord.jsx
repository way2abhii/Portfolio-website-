import { useEffect, useRef } from 'react'
import { isTouch } from '../lib/gsap'
import { gsap } from '../lib/gsap'

/**
 * Wordmark whose letters swell in weight as the cursor approaches —
 * the variable font axis becomes a gravitational field.
 */
export default function VariableWord({ text, min = 140, max = 900, radius = 380, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    const letters = [...el.querySelectorAll('span')]
    const cur = letters.map(() => min + (max - min) * 0.35)
    const target = [...cur]
    const mouse = { x: -9999, y: -9999 }
    let visible = false
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(el)

    const move = (e) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
    }
    if (!isTouch()) window.addEventListener('pointermove', move)
    let t = 0
    const tick = () => {
      if (!visible) return
      t += 0.02
      letters.forEach((l, i) => {
        const r = l.getBoundingClientRect()
        const d = Math.hypot(mouse.x - (r.left + r.width / 2), mouse.y - (r.top + r.height / 2))
        const prox = Math.max(0, 1 - d / radius)
        const idle = (Math.sin(t + i * 0.7) + 1) / 2
        target[i] = isTouch() ? min + (max - min) * idle : min + (max - min) * Math.max(prox, idle * 0.18)
        cur[i] += (target[i] - cur[i]) * 0.12
        l.style.fontVariationSettings = `'wght' ${cur[i].toFixed(1)}`
      })
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      io.disconnect()
      window.removeEventListener('pointermove', move)
    }
  }, [min, max, radius])

  return (
    <div className={`vword ${className}`} ref={ref} aria-label={text}>
      {text.split('').map((c, i) => (
        <span key={i} aria-hidden="true">{c}</span>
      ))}
    </div>
  )
}
