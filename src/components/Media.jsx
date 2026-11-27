import { useEffect, useRef, useState } from 'react'
import { requestArt, bumpArt, artBg } from '../lib/art'
import { gsap } from '../lib/gsap'

/**
 * Media — renders a real image (`src`) or a generated artwork (`art`).
 * `liquid` adds an SVG displacement ripple on hover (see <SvgDefs/>).
 */
export default function Media({ src, art, alt = '', ratio, className = '', liquid = false, priority = false, parallax, as: Tag = 'div', children, ...rest }) {
  const ref = useRef(null)
  const [url, setUrl] = useState(src || null)

  useEffect(() => {
    if (src || !art) return
    let alive = true
    const el = ref.current
    const load = () => requestArt(art, (u) => alive && setUrl(u), priority)
    if (priority) {
      load()
      return () => (alive = false)
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          load()
          io.disconnect()
        }
      },
      { rootMargin: '900px 2400px' },
    )
    io.observe(el)
    const vis = new IntersectionObserver(([e]) => e.isIntersecting && bumpArt(art))
    vis.observe(el)
    return () => {
      alive = false
      io.disconnect()
      vis.disconnect()
    }
  }, [src, art?.style, art?.palette, art?.seed, art?.w, art?.h, priority])

  const onEnter = () => {
    if (!liquid) return
    const img = ref.current.querySelector('img')
    if (!img) return
    img.style.filter = 'url(#liquid)'
    const disp = document.querySelector('#liquid feDisplacementMap')
    const turb = document.querySelector('#liquid feTurbulence')
    gsap.killTweensOf([disp, turb])
    gsap.fromTo(disp, { attr: { scale: 0 } }, { attr: { scale: 70 }, duration: 0.5, ease: 'power2.out', yoyo: true, repeat: 1, repeatDelay: 0.05,
      onComplete: () => (img.style.filter = '') })
    gsap.fromTo(turb, { attr: { baseFrequency: '0.006 0.018' } }, { attr: { baseFrequency: '0.012 0.004' }, duration: 1.1, ease: 'sine.inOut' })
  }

  return (
    <Tag
      ref={ref}
      className={`media ${url ? 'is-loaded' : ''} ${className}`}
      style={{ aspectRatio: ratio, background: artBg(art) }}
      onMouseEnter={onEnter}
      data-parallax={parallax}
      {...rest}
    >
      <img src={url || undefined} alt={alt} draggable="false" decoding="async" />
      {children}
    </Tag>
  )
}
