import { createContext, useCallback, useContext, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { gsap } from '../lib/gsap'
import { scrollTo } from '../lib/lenis'
import { sound } from '../lib/sound'
import { site } from '../config/site'


const Ctx = createContext({ go: () => {} })
export const usePageTransition = () => useContext(Ctx)

const labelFor = (to) => {
  if (to === '/') return 'Index'
  const [, a, b] = to.split('/')


  if (a === 'legal') return 'Legal'
  return a.charAt(0).toUpperCase() + a.slice(1)
}

/**
 * Two transitions:
 *  · curtain — five columns sweep up with the destination's name
 *  · zoom    — a shared element: the clicked image grows to fill the
 *              screen and *becomes* the next page before dissolving
 */
export function TransitionProvider({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const busy = useRef(false)
  const viaTransition = useRef(false)
  const root = useRef(null)

  const land = useCallback(
    (to) => {
      scrollTo(0, { immediate: true, force: true })
      window.scrollTo(0, 0)
      navigate(to)
    },
    [navigate],
  )

  const zoom = useCallback(
    (to, from) => {
      const img = from.querySelector('img')
      const src = img?.currentSrc || img?.src
      if (!src) return false
      const r = from.getBoundingClientRect()
      const clone = document.createElement('div')
      clone.className = 'pt-zoom'
      Object.assign(clone.style, {
        left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`,
        borderRadius: `${parseFloat(getComputedStyle(from.parentElement).borderRadius) || 22}px`, backgroundImage: `url("${src}")`,
      })
      document.body.appendChild(clone)
      const main = document.querySelector('main')
      gsap
        .timeline({ onComplete: () => (clone.remove(), (busy.current = false)) })
        .to(main, { autoAlpha: 0, duration: 0.55, ease: 'power2.out' }, 0)
        .to(clone, { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, borderRadius: 0, duration: 1.1, ease: 'snap' }, 0)
        .add(() => land(to))
        .set(main, { autoAlpha: 1 }, '+=0.12')
        .to(clone, { autoAlpha: 0, scale: 1.05, duration: 0.9, ease: 'power2.inOut' }, '+=0.12')
      return true
    },
    [land],
  )

  const go = useCallback(
    (to, label, opts = {}) => {
      if (busy.current) return
      if (to === location.pathname) {
        scrollTo(0)
        return
      }
      busy.current = true
      viaTransition.current = true
      sound.play('whoosh')
      if (opts.from && zoom(to, opts.from)) return

      const el = root.current
      const cols = el.querySelectorAll('.pt__col')
      el.querySelector('.pt__label-text').textContent = label || labelFor(to)
      gsap
        .timeline({ defaults: { ease: 'snap' }, onComplete: () => (busy.current = false) })
        .set(el, { autoAlpha: 1 })
        .fromTo(cols, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.75, stagger: 0.045 })
        .fromTo(el.querySelectorAll('.pt__label > *'), { yPercent: 120 }, { yPercent: 0, duration: 0.7, stagger: 0.05, ease: 'expo' }, '-=0.35')
        .add(() => land(to))
        .to(el.querySelectorAll('.pt__label > *'), { yPercent: -120, duration: 0.5, stagger: 0.04, ease: 'expo.in' }, '+=0.25')
        .to(cols, { scaleY: 0, transformOrigin: '50% 0%', duration: 0.8, stagger: 0.045 }, '-=0.15')
        .set(el, { autoAlpha: 0 })
    },
    [location.pathname, zoom, land],
  )

  // Browser back/forward: no curtain, but still reset scroll.
  useEffect(() => {
    if (!viaTransition.current) {
      scrollTo(0, { immediate: true, force: true })
      window.scrollTo(0, 0)
    }
    viaTransition.current = false
  }, [location.pathname])

  return (
    <Ctx.Provider value={{ go }}>
      {children}
      <div className="pt" ref={root} aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <span className="pt__col" key={i} />
        ))}
        <div className="pt__label">
          <span className="pt__mark">{site.wordmark}</span>
          <span className="pt__label-text" />
        </div>
      </div>
    </Ctx.Provider>
  )
}

/** `zoom` turns the link's first .media into a shared-element transition. */
export function TLink({ to, label, children, onClick, className = '', zoom = false, ...rest }) {
  const { go } = usePageTransition()
  return (
    <a
      href={to}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        onClick?.(e)
        go(to, label, zoom ? { from: e.currentTarget.querySelector('.media') } : undefined)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}
