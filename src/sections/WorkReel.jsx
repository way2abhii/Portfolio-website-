import { useEffect, useRef } from 'react'
import { requestArt } from '../lib/art'
import { gsap, useGSAP } from '../lib/gsap'
import { projects } from '../data/content'
import { site } from '../config/site'
import Media from '../components/Media'
import Icon from '../components/Icon'

/**
 * Mission Files. A pinned horizontal gallery. Cards shear with scroll velocity,
 * images drift inside their frames, and the rail counts you through.
 */
export default function WorkReel() {
  const root = useRef(null)

  useEffect(() => projects.forEach((p) => requestArt(p.art, () => {})), [])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 900px)', () => {
        const q = gsap.utils.selector(root)
        const track = q('.reel__track')[0]
        const dist = () => track.scrollWidth - window.innerWidth
        const skewTo = gsap.quickTo(q('.reel__card'), 'skewX', { duration: 0.6, ease: 'power3' })
        const tween = gsap.to(track, {
          x: () => -dist(),
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (s) => {
              skewTo(gsap.utils.clamp(-7, 7, s.getVelocity() / -380))
              gsap.set(q('.reel__progress-fill'), { scaleX: s.progress })
            },
            onScrubComplete: () => skewTo(0),
          },
        })
        q('.reel__card').forEach((card) => {
          const img = card.querySelector('.media img')
          gsap.fromTo(img, { xPercent: -9 }, {
            xPercent: 9, ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
          })
          gsap.from(card.querySelectorAll('.reel__meta > *'), {
            y: 40, autoAlpha: 0, stagger: 0.08, duration: 1,
            scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 85%', toggleActions: 'play none none reverse' },
          })
        })
      })
    },
    { scope: root },
  )

  return (
    <section className="reel halftone halftone--blue halftone--br" id="projects" ref={root} data-theme="dark">
      <div className="reel__track">
        <header className="reel__head">
          <span className="eyebrow">(03) Mission Files</span>
          <h2 className="reel__title">
            Completed
            <br />
            <em className="serif">operations.</em>
          </h2>
          <p className="reel__lede">// {projects.length} case files on record. Every panel is a mission; the evidence is on GitHub.</p>
          <span className="reel__hint">
            Keep scrolling <Icon name="arrowRight" size={16} />
          </span>
        </header>

        {projects.map((p, i) => (
          <article className={`reel__card reel__card--${i % 3}`} key={p.slug} data-cursor="Mission">
            <div className="reel__frame">
              <Media art={p.art} liquid className="reel__media" />
              <span className="reel__idx">Mission {String(i + 1).padStart(2, '0')}</span>
              {p.sfx && <span className={`reel__sfx reel__sfx--${i % 3}`} aria-hidden="true">{p.sfx}</span>}
            </div>
            <div className="reel__meta">
              <span>{p.category}</span>
              <h3>{p.title}</h3>
              <p className="reel__text">{p.text}</p>
              <ul className="reel__tags">
                {p.tags.map((t) => <li key={t}>{t}</li>)}
              </ul>
              {p.links.length > 0 && (
                <div className="reel__links">
                  {p.links.map((l) => (
                    <a key={l.label} href={l.href} target="_blank" rel="noreferrer">{l.label} →</a>
                  ))}
                </div>
              )}
            </div>
          </article>
        ))}

        <a className="reel__all" href={site.github.href} target="_blank" rel="noreferrer" data-cursor="Raid the archive">
          <span className="reel__all-count">{site.github.repos}</span>
          <span className="reel__all-text">
            repos on GitHub <Icon name="arrowUpRight" size={16} />
          </span>
          <span className="reel__all-user">@{site.github.href.split('/').pop()}</span>
        </a>
      </div>
      <div className="reel__progress wrap">
        <span className="reel__progress-fill" />
      </div>
    </section>
  )
}
