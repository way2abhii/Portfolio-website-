import { stats } from '../data/content'
import FieldLines from '../components/FieldLines'
import Odometer from '../components/Odometer'

/** Stats over a living magnetic field — move to steer it, click to send a shockwave. */
export default function Impact() {
  return (
    <section className="impact" data-theme="dark" data-cursor="Click">
      <FieldLines />
      <div className="impact__inner wrap">
        <div className="impact__head">
          <span className="eyebrow">(05) By the numbers</span>
          <h2 className="impact__title" data-split>
            With great code comes great <em className="serif">responsibility.</em>
          </h2>
        </div>
        <div className="impact__grid">
          {stats.map((s, i) => (
            <div className="impact__stat" key={s.label} data-reveal data-delay={i * 0.08}>
              <Odometer value={s.value} suffix={s.suffix} className="impact__num" />
              <span className="impact__label">{s.label}</span>
            </div>
          ))}
        </div>
        <span className="impact__hint">Move to steer the spider-sense · Click to send a pulse</span>
      </div>
    </section>
  )
}
