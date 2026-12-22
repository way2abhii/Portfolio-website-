import { useRef, useState } from 'react'
import { ScrollTrigger, useGSAP } from '../lib/gsap'
import { useApp } from '../lib/app'
import { scrollTo } from '../lib/lenis'
import SpiderMark from './SpiderMark'

/**
 * A quiet table of contents pinned to the right edge. Ticks for every
 * chapter; the active one names itself. Click to travel. A spider lets
 * itself down the silk thread as you scroll through the page.
 */
export default function ChapterRail({ chapters }) {
  const ref = useRef(null)
  const [active, setActive] = useState(-1)
  const { ready } = useApp()

  useGSAP(
    () => {
      if (!ready) return
      chapters.forEach((c, i) => {
        const el = document.querySelector(c.sel)
        if (!el) return
        // start-only triggers stay correct across pinned sections
        ScrollTrigger.create({
          trigger: el,
          start: 'top 50%',
          onEnter: () => setActive(i),
          onLeaveBack: () => setActive(i - 1),
        })
      })
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (s) => ref.current?.style.setProperty('--p', s.progress.toFixed(4)),
      })
    },
    { dependencies: [ready] },
  )

  return (
    <nav className={`rail ${active >= 0 ? 'is-on' : ''}`} ref={ref} aria-label="Chapters">
      <span className="rail__label" key={active}>
        <span className="rail__no">{String(active + 1).padStart(2, '0')}</span>
        {chapters[active]?.label}
      </span>
      <ol className="rail__ticks">
        <li className="rail__spider" aria-hidden="true">
          <SpiderMark size={14} weight={4.6} />
        </li>
        {chapters.map((c, i) => (
          <li key={c.label}>
            <button
              className={i === active ? 'is-active' : i < active ? 'is-past' : ''}
              onClick={() => {
                const el = document.querySelector(c.sel)
                if (el) scrollTo(el, { duration: 2 })
              }}
              aria-label={`Go to ${c.label}`}
              aria-current={i === active}
            />
          </li>
        ))}
      </ol>
    </nav>
  )
}
