import { useEffect, useRef } from 'react'
import { gsap, isTouch, reduced } from '../lib/gsap'
import { webGeometry, webPaths } from '../lib/web'
import { sound } from '../lib/sound'

const NS = 'http://www.w3.org/2000/svg'
// clicks on controls do their normal job; everywhere else fires a web
const SKIP = 'a, button, input, textarea, select, label, summary, [role="button"], [data-no-web], .menu, .secret'
const WORDS = ['THWIP!', 'THWIP!', 'THWIP!', 'THWAP!']

const el = (tag, attrs) => {
  const n = document.createElementNS(NS, tag)
  for (const k in attrs) n.setAttribute(k, attrs[k])
  return n
}

/**
 * Web-shooters. Click anywhere that isn't a control: a strand of silk
 * shoots in from the nearer bottom corner, splats into a web where you
 * clicked, and a comic "THWIP!" pops out.
 */
export default function WebShooter() {
  const svg = useRef(null)
  const fx = useRef(null)

  useEffect(() => {
    if (isTouch() || reduced()) return
    let seed = 7
    let lastWord = 0

    const shoot = (e) => {
      if (e.button !== 0 || e.target.closest?.(SKIP)) return
      if (document.documentElement.classList.contains('menu-open')) return
      const x = e.clientX
      const y = e.clientY
      const W = window.innerWidth
      const H = window.innerHeight
      const ox = x < W / 2 ? -10 : W + 10
      const oy = H + 10
      const g = el('g', {})
      const line = el('path', { class: 'ws__line', pathLength: '1', d: `M${ox} ${oy}Q${(ox + x) / 2} ${(oy + y) / 2 + 60} ${x} ${y}` })
      const web = webPaths(webGeometry({ r: 30 + Math.random() * 28, spokes: 8 + (seed % 4), rings: 3, jitter: 0.9, sag: 0.3, seed: seed++ }))
      const splat = el('g', { class: 'ws__splat' })
      ;[...web.spokes, ...web.rings].forEach((d) => splat.appendChild(el('path', { d })))
      g.append(line, splat)
      svg.current.appendChild(g)
      sound.play('thwip')

      gsap.set(splat, { x, y, rotation: Math.random() * 120, scale: 0.15, transformOrigin: '50% 50%', opacity: 0 })
      gsap
        .timeline({ onComplete: () => g.remove() })
        .fromTo(line, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.14, ease: 'power2.in' })
        .to(splat, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.4)' })
        .to(line, { opacity: 0, duration: 0.3 }, '<0.05')
        .to(splat, { opacity: 0, scale: 1.08, duration: 0.8, ease: 'power2.in' }, '+=0.8')

      const now = performance.now()
      if (now - lastWord < 650) return
      lastWord = now
      const word = document.createElement('span')
      word.className = 'ws__word'
      word.textContent = WORDS[Math.floor(Math.random() * WORDS.length)]
      word.style.left = `${x}px`
      word.style.top = `${y}px`
      fx.current.appendChild(word)
      const tilt = (Math.random() - 0.5) * 24
      gsap
        .timeline({ onComplete: () => word.remove() })
        .fromTo(word, { xPercent: -50, yPercent: -150, scale: 0.2, rotation: tilt - 20, autoAlpha: 0 }, { scale: 1, rotation: tilt, autoAlpha: 1, duration: 0.5, ease: 'back.out(3)', delay: 0.1 })
        .to(word, { yPercent: -230, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, '+=0.35')
    }

    window.addEventListener('pointerdown', shoot)
    return () => window.removeEventListener('pointerdown', shoot)
  }, [])

  return (
    <>
      <svg className="ws" ref={svg} aria-hidden="true" />
      <div className="ws-fx" ref={fx} aria-hidden="true" />
    </>
  )
}
