import { achievements, marquee } from '../data/content'
import Marquee from '../components/Marquee'

/** Achievements board — pinned milestones, with the skill marquee beneath. */
export default function Clients() {
  return (
    <section className="clients halftone halftone--tr" data-theme="dark">
      <div className="clients__grid wrap">
        <div className="clients__head">
          <span className="eyebrow">(06) Achievements Board</span>
          <h2 className="clients__title" data-split>
            Pinned <em className="serif">milestones.</em>
          </h2>
        </div>
        <ul className="ach">
          {achievements.map((a, i) => (
            <li className="ach__item" key={a.text} data-reveal data-delay={i * 0.08}>
              <span className="ach__icon">{a.icon}</span>
              <span className="ach__no">{String(i + 1).padStart(2, '0')}</span>
              <span className="ach__text">{a.text}</span>
            </li>
          ))}
        </ul>
      </div>
      <Marquee className="clients__marquee" speed={70}>
        {marquee.map((s) => (
          <span className="clients__mq-item" key={s}>
            {s}
            <span className="clients__star" aria-hidden="true">🕸</span>
          </span>
        ))}
      </Marquee>
    </section>
  )
}
