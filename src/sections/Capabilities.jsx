import { useRef, useState } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { services } from '../data/content'
import Media from '../components/Media'
import WebCorner from '../components/WebCorner'

const STEP = 360 / 14

function Bars({ items }) {
  return (
    <ul className="sk">
      {items.map(([name, v]) => (
        <li key={name} className="sk__row">
          <span className="sk__name">{name}</span>
          <span className="sk__val">{v}%</span>
          <span className="sk__bar"><span style={{ '--v': v / 100 }} /></span>
        </li>
      ))}
    </ul>
  )
}

/**
 * Spider Powers. A rolodex drum of skill categories in true CSS 3D. Scroll
 * turns the cylinder; the skill bars and artwork follow the front face.
 */
export default function Capabilities() {
  const root = useRef(null)
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 900px)', () => {
        const q = gsap.utils.selector(root)
        const drum = q('.caps__drum')[0]
        const items = q('.caps__item')
        const n = items.length
        const place = () => {
          const h = items[0].offsetHeight
          const R = h / 2 / Math.tan(((STEP / 2) * Math.PI) / 180)
          items.forEach((el, i) => (el.style.transform = `rotateX(${-i * STEP}deg) translateZ(${R}px)`))
          gsap.set(drum, { z: -R })
        }
        place()
        const shade = () => {
          const rot = gsap.getProperty(drum, 'rotationX')
          items.forEach((el, i) => {
            const d = Math.abs(rot - i * STEP) / STEP
            el.style.opacity = Math.max(0.06, 1 - d * 0.42)
            el.classList.toggle('is-front', d < 0.5)
          })
        }
        shade()
        let last = 0
        gsap.to(drum, {
          rotationX: (n - 1) * STEP,
          ease: 'none',
          onUpdate: shade,
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${n * 60}%`,
            pin: true,
            scrub: 1,
            snap: { snapTo: 1 / (n - 1), duration: { min: 0.3, max: 0.8 }, ease: 'power3.inOut', delay: 0.08 },
            onRefresh: place,
            onUpdate: (s) => {
              const idx = Math.round(s.progress * (n - 1))
              if (idx !== last) {
                last = idx
                setActive(idx)
              }
              gsap.set(q('.caps__bar-fill'), { scaleX: s.progress })
            },
          },
        })
      })
    },
    { scope: root },
  )

  const s = services[active]
  return (
    <section className="caps halftone halftone--bl" id="skills" ref={root} data-theme="light">
      <WebCorner corner="tr" seed={9} spokes={6} />
      <div className="caps__pin wrap">
        <div className="caps__side">
          <span className="eyebrow">(02) Spider Powers</span>
          <h2 className="caps__title">
            The arsenal of <em className="serif">abilities.</em>
          </h2>
          <p className="caps__sense">
            <span className="caps__sense-dot" /> Spider-sense: tingling
          </p>
          <div className="caps__detail" key={active}>
            <Bars items={s.items} />
          </div>
          <div className="caps__count">
            <span className="caps__count-cur">{String(active + 1).padStart(2, '0')}</span>
            <span className="caps__bar"><span className="caps__bar-fill" /></span>
            <span>{String(services.length).padStart(2, '0')}</span>
          </div>
        </div>

        <div className="caps__stage">
          <div className="caps__drum">
            {services.map((sv, i) => (
              <div className="caps__item" key={sv.title}>
                <span className="caps__no">{String(i + 1).padStart(2, '0')}</span>
                {sv.title}
              </div>
            ))}
          </div>
          <div className="caps__visual">
            <div className="shell">
              <div className="shell__core">
                {services.map((sv, i) => (
                  <Media key={sv.title} art={{ ...sv.art, w: 900, h: 1100 }} className={`caps__media ${i === active ? 'is-active' : ''}`} priority={i < 2} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <ul className="caps__list">
          {services.map((sv, i) => (
            <li key={sv.title} className="caps__row">
              <span className="caps__no">{String(i + 1).padStart(2, '0')}</span>
              <h3>{sv.title}</h3>
              <Bars items={sv.items} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
