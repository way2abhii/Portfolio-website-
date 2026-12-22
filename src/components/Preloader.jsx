import { useRef } from 'react'
import { gsap, useGSAP, reduced } from '../lib/gsap'
import { stopScroll, startScroll } from '../lib/lenis'
import { webGeometry, webPaths } from '../lib/web'
import { Dangle } from './SpiderMark'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ&#%*+/0123456789'
const REEL = 9
const WEB = webPaths(webGeometry({ r: 150, spokes: 16, rings: 13, sag: 0.13, jitter: 0.35, seed: 26 }))

/** The full-screen web; drawn once in each half of the eyelid so it tears open with it. */
function WebSheet() {
  return (
    <svg className="pre__web" viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {WEB.spokes.map((d, i) => <path key={`s${i}`} className="pre__spoke" d={d} pathLength="1" />)}
      {WEB.rings.map((d, i) => <path key={`r${i}`} className="pre__ring" d={d} pathLength="1" />)}
    </svg>
  )
}

/**
 * Slot-reel wordmark + counter while a web spins itself across the screen and
 * a spider lets itself down. When loading completes the spider zips back up and
 * the screen tears open along its horizon line, web and all.
 */
export default function Preloader({ onReady, onFinish }) {
  const root = useRef(null)
  const letters = 'ABHINAV'.split('')

  useGSAP(
    () => {
      stopScroll()
      const q = gsap.utils.selector(root)
      const num = q('.pre__num')[0]
      const count = { v: 0 }
      let seen = false
      try {
        seen = sessionStorage.getItem('abhinav:intro') === '1'
        sessionStorage.setItem('abhinav:intro', '1')
      } catch {
        /* storage unavailable */
      }
      const fast = reduced() || seen
      const load = fast ? 0.4 : 2.3
      const drop = Math.min(220, Math.max(80, window.innerHeight * 0.2))

      const tl = gsap.timeline({
        onComplete: () => {
          startScroll()
          onFinish()
        },
      })
      tl.to(count, {
        v: 100,
        duration: load,
        ease: 'silk',
        onUpdate: () => (num.textContent = String(Math.round(count.v)).padStart(3, '0')),
      }, 0)
        .fromTo(q('.pre__line'), { scaleX: 0 }, { scaleX: 1, duration: load, ease: 'silk' }, 0)
        .fromTo(q('.pre__spoke'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: fast ? 0.3 : 0.9, stagger: fast ? 0 : 0.02, ease: 'power2.out' }, 0)
        .fromTo(q('.pre__ring'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: fast ? 0.3 : 1.1, stagger: fast ? 0 : 0.07, ease: 'power1.inOut' }, fast ? 0 : 0.3)
        .fromTo(q('.pre__drop .dangle__thread'), { height: 0 }, { height: drop, duration: fast ? 0.4 : 2, ease: 'elastic.out(1, 0.5)' }, 0.1)
        .fromTo(q('.pre__reel'), { yPercent: 0 }, { yPercent: -((REEL - 1) / REEL) * 100, duration: fast ? 0.3 : 1.9, stagger: 0.07, ease: 'expo' }, 0.15)
        .fromTo(q('.pre__meta > *'), { yPercent: 120 }, { yPercent: 0, duration: 1, stagger: 0.08 }, 0.1)
        .to(q('.pre__drop .dangle__thread'), { height: 0, duration: 0.5, ease: 'expo.in' }, '+=0.1')
        .to(q('.pre__drop'), { autoAlpha: 0, duration: 0.2 }, '>-0.15')
        .to(q('.pre__slot'), { yPercent: -110, duration: 0.8, stagger: 0.035, ease: 'expo.in' }, '<')
        .to(q('.pre__meta > *'), { yPercent: -120, duration: 0.6, stagger: 0.04, ease: 'expo.in' }, '<')
        .to(q('.pre__line'), { scaleX: 0, transformOrigin: '100% 50%', duration: 0.6, ease: 'expo.in' }, '<0.2')
        .call(onReady)
        .to(q('.pre__top'), { yPercent: -100, duration: 1.2, ease: 'snap' }, '-=0.05')
        .to(q('.pre__bot'), { yPercent: 100, duration: 1.2, ease: 'snap' }, '<')
    },
    { scope: root },
  )

  return (
    <div className="pre" ref={root} aria-hidden="true">
      <div className="pre__top"><WebSheet /></div>
      <div className="pre__bot"><WebSheet /></div>
      <div className="pre__content">
        <Dangle className="pre__drop" len="0px" size={30} />
        <div className="pre__word">
          {letters.map((l, i) => (
            <span className="pre__mask" key={i}>
              <span className="pre__slot">
                <span className="pre__reel">
                  {Array.from({ length: REEL - 1 }, (_, k) => (
                    <span key={k}>{GLYPHS[(i * 7 + k * 5) % GLYPHS.length]}</span>
                  ))}
                  <span>{l}</span>
                </span>
              </span>
            </span>
          ))}
        </div>
        <span className="pre__line" />
        <div className="pre__meta pre__meta--l">
          <span>Calibrating spider-sense…</span>
        </div>
        <div className="pre__meta pre__meta--r">
          <span className="pre__num">000</span>
        </div>
      </div>
    </div>
  )
}
