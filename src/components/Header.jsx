import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { stopScroll, startScroll } from '../lib/lenis'
import { site } from '../config/site'
import { RollText } from './Button'
import Media from './Media'
import Icon from './Icon'
import SoundToggle from './SoundToggle'

export function Clock({ tz = site.timezone, withSeconds = false }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <time className="clock">
      {now.toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', ...(withSeconds && { second: '2-digit' }) })}
    </time>
  )
}

export function Logo() {
  return (
    <span className="logo">
      <svg className="logo__mark" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="16" cy="16" r="5.5" fill="none" stroke="currentColor" strokeWidth="1" />
        <path d="M16 1v30M1 16h30M5.4 5.4l21.2 21.2M26.6 5.4 5.4 26.6" stroke="var(--accent)" strokeWidth="1" />
      </svg>
      <span className="logo__word">{site.wordmark}</span>
    </span>
  )
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState(0)
  const root = useRef(null)
  const menu = useRef(null)
  const tl = useRef(null)
  const wasOpen = useRef(false)

  // hide on scroll down / reveal on scroll up
  useGSAP(
    () => {
      const bar = root.current
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          const hide = self.scroll() > 160 && self.direction === 1
          gsap.to(bar, { yPercent: hide ? -160 : 0, duration: 0.7, ease: hide ? 'expo.in' : 'expo', overwrite: 'auto' })
          bar.classList.toggle('is-scrolled', self.scroll() > 40)
        },
      })
    },
    { scope: root },
  )

  // menu timeline
  useGSAP(
    () => {
      const q = gsap.utils.selector(menu)
      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: 'expo' } })
        .set(menu.current, { visibility: 'visible' })
        .fromTo(menu.current, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'snap' })
        .fromTo(q('.menu__link-text'), { yPercent: 120, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.1, stagger: 0.06 }, 0.35)
        .fromTo(q('.menu__idx'), { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 0.8, stagger: 0.06 }, 0.5)
        .fromTo(q('.menu__preview'), { clipPath: 'inset(100% 0% 0% 0% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.2, ease: 'silk' }, 0.3)
        .fromTo(q('.menu__foot > *'), { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.05 }, 0.55)
    },
    { scope: menu },
  )

  useEffect(() => {
    if (!tl.current) return
    if (open) {
      stopScroll()
      tl.current.timeScale(1).play()
    } else if (wasOpen.current) {
      startScroll()
      tl.current.timeScale(1.6).reverse()
    }
    wasOpen.current = open
    document.documentElement.classList.toggle('menu-open', open)
  }, [open])

  useEffect(() => {
    const key = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  return (
    <>
      <header className="hdr" ref={root}>
        <a href="#hero" className="hdr__logo" aria-label={`${site.name} home`}>
          <Logo />
        </a>

        <nav className="hdr__island" aria-label="Primary">
          {site.nav.slice(1).map((n) => (
            <a key={n.to} href={n.to} className="hdr__link">
              <RollText>{n.label}</RollText>
            </a>
          ))}
          <span className="hdr__sep" />
          <span className="hdr__time">
            <span className="hdr__pulse" />
            IST <Clock />
          </span>
        </nav>

        <div className="hdr__right">
          <SoundToggle className="hdr__snd" />
          <a href="#contact" className="hdr__cta">
            <RollText>Send signal</RollText>
          </a>
          <button className={`burger ${open ? 'is-open' : ''}`} onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className="menu" ref={menu} aria-hidden={!open} inert={open ? undefined : ''}>
        <div className="menu__inner">
          <ul className="menu__links">
            {site.nav.map((n, i) => (
              <li key={n.to} onMouseEnter={() => setHover(i)}>
                <a href={n.to} className={`menu__link ${hover === i ? 'is-hover' : ''}`} onClick={() => setOpen(false)}>
                  <span className="menu__idx">0{i + 1}</span>
                  <span className="menu__mask">
                    <span className="menu__link-text">{n.label}</span>
                  </span>
                  <Icon name="arrowUpRight" size={40} stroke={1} className="menu__arrow" />
                </a>
              </li>
            ))}
          </ul>

          <div className="menu__preview">
            {site.nav.map((n, i) => (
              <Media key={n.to} art={n.art} className={`menu__media ${hover === i ? 'is-active' : ''}`} priority />
            ))}
            <span className="menu__preview-cap">{site.nav[hover].label} — 0{hover + 1}</span>
          </div>

          <div className="menu__foot">
            <a href={`mailto:${site.email}`} className="menu__mail">{site.email}</a>
            <div className="menu__socials">
              <a href={site.github.href} target="_blank" rel="noreferrer"><RollText>GitHub</RollText></a>
            </div>
            <span className="menu__addr">{site.location}</span>
            <SoundToggle className="menu__snd" />
          </div>
        </div>
      </div>
    </>
  )
}
