import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { process } from '../data/content'
import Media from '../components/Media'

/** Clippings & records. A physical deck — each card slides over the last, which tilts away into depth. */
export default function Process() {
  const root = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const items = q('.proc__item')
      items.forEach((item, i) => {
        if (i === items.length - 1) return
        const card = item.querySelector('.proc__card')
        gsap
          .timeline({ scrollTrigger: { trigger: items[i + 1], start: 'top bottom', end: 'top 14%', scrub: true } })
          .to(card, { scale: 0.88, rotationX: 10, yPercent: -4, transformOrigin: '50% 0%', ease: 'none' }, 0)
          .to(item.querySelector('.proc__shade'), { opacity: 0.7, ease: 'none' }, 0)
      })
    },
    { scope: root },
  )

  return (
    <section className="proc halftone halftone--tl" id="experience" ref={root} data-theme="light">
      <header className="proc__head wrap">
        <span className="eyebrow">(04) Newspaper Clippings & Education Records</span>
        <h2 className="proc__title" data-split>
          Reports from the <em className="serif">field.</em>
        </h2>
      </header>
      <div className="proc__stack wrap">
        {process.map((p, i) => (
          <div className="proc__item" key={p.no} style={{ '--i': i }}>
            <article className="proc__card">
              {p.masthead && (
                <header className="proc__mast">
                  <span className="proc__paper">{p.masthead[0]}</span>
                  <span className="proc__edition">{p.masthead[1]}</span>
                </header>
              )}
              {p.stamp && <span className="proc__stamp" aria-hidden="true">{p.stamp}</span>}
              <div className="proc__no serif">{p.no}</div>
              <div className="proc__body">
                <div className="proc__tags"><span>{p.kind}</span></div>
                <h3 className="proc__name">{p.title}</h3>
                <p className="proc__text">{p.sub}</p>
                {p.bullets && (
                  <ul className="proc__bullets">
                    {p.bullets.map((b) => <li key={b}>{b}</li>)}
                  </ul>
                )}
                <span className="proc__dur">{p.duration}</span>
              </div>
              <Media art={p.art} className="proc__media" />
              <span className="proc__shade" />
            </article>
          </div>
        ))}
      </div>
    </section>
  )
}
