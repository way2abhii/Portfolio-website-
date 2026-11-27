import { gsap, ScrollTrigger, SplitText, useGSAP } from './gsap'
import { setTheme } from './theme'
import { useApp } from './app'

/**
 * Page-level choreography. Declarative attributes inside `scope`:
 *   data-split            → masked line-by-line rise
 *   data-split="chars"    → per-character 3D flip-up
 *   data-reveal           → heavy fade-up with blur
 *   data-reveal="clip"    → clip-path wipe from below (media)
 *   data-parallax="0.15"  → inner image drifts against scroll
 *   data-theme="light"    → page palette morphs when section crosses centre
 *   data-delay="0.2"      → per-element delay
 */
export function useReveals(scope, initialTheme = 'dark') {
  const { ready } = useApp()

  useGSAP(
    () => {
      setTheme(initialTheme, true)
      if (!ready) return
      const root = scope.current

      // Start-only triggers: each section owns the palette until the next one
      // begins. Robust to pinned sections and to instant jumps (anchors, keys).
      const themed = [...root.querySelectorAll('[data-theme]')]
      themed.forEach((el, i) => {
        const prev = i ? themed[i - 1].dataset.theme : initialTheme
        ScrollTrigger.create({
          trigger: el,
          start: el.dataset.themeStart || 'top 55%',
          onEnter: () => setTheme(el.dataset.theme),
          onLeaveBack: () => setTheme(prev),
        })
      })

      root.querySelectorAll('[data-split]').forEach((el) => {
        const chars = el.dataset.split === 'chars'
        const delay = parseFloat(el.dataset.delay || 0)
        SplitText.create(el, {
          type: chars ? 'chars,words,lines' : 'lines',
          mask: 'lines',
          linesClass: 'split-line',
          autoSplit: true,
          onSplit(self) {
            return gsap.from(chars ? self.chars : self.lines, {
              yPercent: 115,
              rotateX: chars ? -60 : 0,
              rotate: chars ? 0 : 2.5,
              transformOrigin: '0% 100%',
              duration: chars ? 1.1 : 1.35,
              stagger: chars ? 0.022 : 0.1,
              delay,
              ease: 'expo',
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            })
          },
        })
      })

      gsap.utils.toArray('[data-reveal]', root).forEach((el) => {
        const clip = el.dataset.reveal === 'clip'
        const delay = parseFloat(el.dataset.delay || 0)
        gsap.from(el, {
          ...(clip
            ? { clipPath: 'inset(100% 0% 0% 0% round 28px)', scale: 1.08 }
            : { y: 70, autoAlpha: 0, filter: 'blur(10px)' }),
          duration: clip ? 1.6 : 1.4,
          delay,
          ease: clip ? 'silk' : 'expo',
          clearProps: 'filter',
          scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        })
      })

      gsap.utils.toArray('[data-parallax]', root).forEach((el) => {
        const amt = parseFloat(el.dataset.parallax || 0.15) * 100
        const img = el.querySelector('img') || el
        gsap.fromTo(
          img,
          { yPercent: -amt / 2, scale: 1 + amt / 100 },
          {
            yPercent: amt / 2,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      })

      requestAnimationFrame(() => ScrollTrigger.refresh())
    },
    { scope, dependencies: [ready] },
  )
}
