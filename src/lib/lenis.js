import Lenis from 'lenis'
import { gsap, ScrollTrigger, reduced } from './gsap'

let lenis = null

export function initLenis() {
  if (lenis || reduced()) return lenis
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
  })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export const getLenis = () => lenis
export const velocity = () => (lenis ? lenis.velocity : 0)

export function scrollTo(target, opts = {}) {
  if (lenis) lenis.scrollTo(target, { duration: 1.6, ...opts })
  else {
    // reduced-motion fallback: native scroll, still honouring element targets + offset
    const top = typeof target === 'number' ? target : target?.getBoundingClientRect ? target.getBoundingClientRect().top + window.scrollY + (opts.offset || 0) : 0
    window.scrollTo({ top, behavior: opts.immediate ? 'auto' : 'smooth' })
  }
}

export const stopScroll = () => (lenis ? lenis.stop() : (document.documentElement.style.overflow = 'hidden'))
export const startScroll = () => (lenis ? lenis.start() : (document.documentElement.style.overflow = ''))
