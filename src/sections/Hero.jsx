import { useRef } from 'react'
import { gsap, SplitText, useGSAP, isTouch } from '../lib/gsap'
import { setTheme } from '../lib/theme'
import { useApp } from '../lib/app'
import { site } from '../config/site'
import HeroShader from '../components/HeroShader'
import Button from '../components/Button'

/** A word that flips through a 3D drum, smoothly re-measuring its slot. */
function RotatingWord({ words, ready }) {
  const ref = useRef(null)
  useGSAP(
    () => {
      if (!ready) return
      const items = gsap.utils.toArray('.rw__item', ref.current)
      const widths = () => items.map((el) => el.offsetWidth)
      gsap.set(ref.current, { width: widths()[0] })
      gsap.set(items, { yPercent: 110, rotateX: -85, autoAlpha: 0 })
      gsap.to(items[0], { yPercent: 0, rotateX: 0, autoAlpha: 1, duration: 1.5, delay: 0.5, ease: 'expo' })
      let i = 0
      const next = () => {
        const a = items[i]
        i = (i + 1) % items.length
        const b = items[i]
        gsap
          .timeline()
          .to(a, { yPercent: -110, rotateX: 85, autoAlpha: 0, duration: 0.75, ease: 'expo.in' })
          .to(ref.current, { width: widths()[i], duration: 1.1, ease: 'expo' }, 0.4)
          .fromTo(b, { yPercent: 110, rotateX: -85, autoAlpha: 0 }, { yPercent: 0, rotateX: 0, autoAlpha: 1, duration: 1.2, ease: 'expo' }, 0.5)
      }
      const id = setInterval(() => !document.hidden && next(), 3200)
      return () => clearInterval(id)
    },
    { scope: ref, dependencies: [ready] },
  )
  return (
    <span className="rw serif" ref={ref} aria-hidden="true">
      <span className="rw__sizer">{words[0]}</span>
      {words.map((w) => (
        <span className="rw__item" key={w}>{w}</span>
      ))}
    </span>
  )
}

/**
 * The Wall. A living WebGL spider-web, the name tilting toward the cursor,
 * and a shutter — scrolling sweeps paper slats across to reveal the motto.
 */
export default function Hero() {
  const root = useRef(null)
  const progress = useRef(0)
  const { ready } = useApp()
  const words = site.heroWords

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      gsap
        .timeline({
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: '+=150%',
            scrub: 0.9,
            pin: true,
            onUpdate: (s) => {
              progress.current = s.progress
              setTheme(s.progress > 0.8 ? 'light' : 'dark')
            },
          },
        })
        .to(q('.hero__l1'), { xPercent: -14, ease: 'none' }, 0)
        .to(q('.hero__l2'), { xPercent: 10, ease: 'none' }, 0)
        .to(q('.hero__l3'), { xPercent: -6, ease: 'none' }, 0)
        .to(q('.hero__inner'), { scale: 1.22, autoAlpha: 0, filter: 'blur(16px)', ease: 'power1.in', duration: 0.7 }, 0)
        .fromTo(q('.hero__slat'), { scaleX: 0 }, { scaleX: 1, ease: 'power3.inOut', duration: 0.5, stagger: { each: 0.045, from: 'center' } }, 0.12)
        .fromTo(q('.hero__def > *'), { y: 80, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.04, ease: 'power3.out', duration: 0.35 }, 0.62)

      if (!isTouch()) {
        const title = q('.hero__title')[0]
        const rx = gsap.quickTo(title, 'rotationX', { duration: 1.4, ease: 'power3' })
        const ry = gsap.quickTo(title, 'rotationY', { duration: 1.4, ease: 'power3' })
        const tx = gsap.quickTo(title, 'x', { duration: 1.4, ease: 'power3' })
        const move = (e) => {
          const nx = e.clientX / window.innerWidth - 0.5
          const ny = e.clientY / window.innerHeight - 0.5
          ry(nx * 9)
          rx(-ny * 7)
          tx(nx * -18)
        }
        window.addEventListener('pointermove', move)
        return () => window.removeEventListener('pointermove', move)
      }
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (!ready) return
      const q = gsap.utils.selector(root)
      const split = SplitText.create(q('.hero__txt'), { type: 'chars,words' })
      gsap
        .timeline({ delay: 0.15 })
        .from(split.chars, { yPercent: 120, rotateX: -95, transformOrigin: '50% 100% -40px', stagger: 0.028, duration: 1.5, ease: 'expo' })
        .from(q('.hero__top > *'), { yPercent: 120, autoAlpha: 0, stagger: 0.08, duration: 1.1 }, 0.5)
        .from(q('.hero__bottom > *'), { y: 40, autoAlpha: 0, filter: 'blur(8px)', stagger: 0.1, duration: 1.3, clearProps: 'filter' }, 0.8)
        .from(q('.hero__scroll-line'), { scaleY: 0, transformOrigin: '50% 0%', duration: 1.4 }, 1.1)
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <section className="hero" id="hero" ref={root}>
      <HeroShader intro={ready} progress={progress} />
      <div className="hero__inner wrap">
        <div className="hero__top">
          <span className="hero__meta">( 🕸 {site.alias} )</span>
          <span className="hero__meta">B.Tech CS · MIT – AKTU</span>
          <span className="hero__meta hero__meta--r">{site.location}</span>
        </div>

        <h1 className="hero__title" aria-label={`Abhinav Varshney — ${site.tagline}`}>
          <span className="hero__line hero__l1"><span className="hero__txt">Abhinav</span></span>
          <span className="hero__line hero__l2"><span className="hero__txt">Varshney</span></span>
          <span className="hero__line hero__l3">
            <RotatingWord words={words} ready={ready} />
          </span>
        </h1>

        <div className="hero__bottom">
          <p className="hero__lede">{site.tagline}</p>
          <div className="hero__btns">
            <Button href="#projects" variant="glass">View missions</Button>
            <Button href="#contact" variant="glass" icon="arrowRight">Send signal</Button>
          </div>
          <div className="hero__scroll" aria-hidden="true">
            <span>Scroll to unmask</span>
            <span className="hero__scroll-line" />
          </div>
        </div>
      </div>

      <div className="hero__aperture">
        <div className="hero__slats" aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => <span className="hero__slat" key={i} />)}
        </div>
        <div className="hero__def">
          <span className="hero__def-word serif">The Code Slinger</span>
          <span className="hero__def-meta">
            <span>Abhinav Varshney</span>
            <span>AI/ML Engineer</span>
          </span>
          <p className="hero__def-text">“{site.quote}” 🕸</p>
        </div>
      </div>
    </section>
  )
}
