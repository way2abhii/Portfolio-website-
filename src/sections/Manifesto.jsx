import { Fragment, useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { profile } from '../data/content'
import Media from '../components/Media'
import Button from '../components/Button'
import WebCorner from '../components/WebCorner'

const T = [
  'Aspiring', { em: 'AI/ML' }, 'Engineer', 'with', 'hands-on', 'experience', 'building', 'intelligent', 'automation', 'systems,',
  { pill: { style: 'web', palette: 'spidey', seed: 3, w: 600, h: 360 } },
  'Generative', 'AI', 'applications,', 'and', 'data', 'pipelines.', 'Proficient', 'in', 'designing', { em: 'agentic' }, 'workflows',
  { pill: { style: 'sense', palette: 'suit', seed: 9, w: 600, h: 360 } }, 'using', 'LangChain', 'and', { em: 'LangGraph.' },
]

/** Case File #001. Words surface from the fog as you read; images open inside the sentence. */
export default function Manifesto() {
  const root = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const tl = gsap.timeline({
        scrollTrigger: { trigger: q('.mf__text')[0], start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
      })
      tl.fromTo(q('.mf__w'), { opacity: 0.1, filter: 'blur(4px)', y: 8 }, { opacity: 1, filter: 'blur(0px)', y: 0, stagger: 0.05, ease: 'none' }, 0)
      q('.mf__pill').forEach((p) => {
        const idx = +p.dataset.i
        tl.fromTo(p.firstElementChild, { clipPath: 'inset(0% 50% 0% 50% round 999px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px)', ease: 'power2.inOut', duration: 0.5 }, idx * 0.05)
        tl.fromTo(p.querySelector('img'), { scale: 1.6 }, { scale: 1, ease: 'power2.out', duration: 0.6 }, idx * 0.05)
      })
      tl.fromTo(q('.mf__em-line'), { scaleX: 0 }, { scaleX: 1, stagger: 0.6, ease: 'none', duration: 0.3 }, 0.2)
    },
    { scope: root },
  )

  let wi = 0
  return (
    <section className="mf halftone halftone--tr" id="about" ref={root} data-theme="light" data-theme-start="top bottom">
      <WebCorner corner="tr" seed={4} />
      <div className="wrap mf__grid">
        <div className="mf__aside">
          <span className="eyebrow">(01) Case File #001</span>
          <span className="mf__note" data-reveal>// The identity behind the mask. File: AV-2026-MIT</span>
        </div>
        <p className="mf__text">
          {T.map((t, i) => {
            const n = wi++
            if (typeof t === 'string') return <Fragment key={i}><span className="mf__w">{t}</span>{' '}</Fragment>
            if (t.em)
              return (
                <Fragment key={i}>
                  <span className="mf__w mf__em serif">{t.em}<span className="mf__em-line" /></span>{' '}
                </Fragment>
              )
            return (
              <Fragment key={i}>
                <span className="mf__pill" data-i={n}>
                  <Media art={t.pill} as="span" />
                </span>{' '}
              </Fragment>
            )
          })}
        </p>
        <div className="mf__foot">
          <div>
            <p data-reveal>
              Developing scalable backend APIs with FastAPI/Flask, and training deep learning models. Passionate about solving complex real-world problems through innovative, production-ready AI solutions. 🕸
            </p>
            <p data-reveal data-delay="0.05" style={{ marginTop: '1.2em' }}>
              Selected and active participant in the University's Core Technical Mentorship Program. B.Tech in Computer Science at Moradabad Institute of Technology (AKTU).
            </p>
          </div>
          <div data-reveal data-delay="0.1">
            <span className="eyebrow">Subject profile</span>
            <dl className="pf">
              {profile.map((f) => (
                <div className="pf__row" key={f.k}>
                  <dt>{f.k}</dt>
                  <dd>{f.v}</dd>
                </div>
              ))}
            </dl>
            <Button href="#contact" variant="solid">Send signal</Button>
          </div>
        </div>
      </div>
    </section>
  )
}
