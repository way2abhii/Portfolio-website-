import { SPIDER_BODY_D, SPIDER_LEGS_D } from '../lib/web'

/** The spider emblem. Inherits `currentColor`; `weight` thickens the legs for tiny sizes. */
export default function SpiderMark({ size = 24, weight = 3.6, className = '', title }) {
  return (
    <svg
      className={`spider ${className}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : 'true'}
      aria-label={title}
    >
      <path d={SPIDER_LEGS_D} fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="32" cy="22.5" rx="4.2" ry="4.6" fill="currentColor" />
      <path d={SPIDER_BODY_D} fill="currentColor" />
    </svg>
  )
}

/** A spider hanging from a silk thread. It sways; the thread length is `--len`. */
export function Dangle({ len = '24vh', size = 26, className = '' }) {
  return (
    <span className={`dangle ${className}`} style={{ '--len': len }} aria-hidden="true">
      <span className="dangle__thread" />
      <SpiderMark size={size} weight={4.2} className="dangle__spider" />
    </span>
  )
}
