import { useRef } from 'react'
import { gsap, useGSAP, isTouch } from '../lib/gsap'

export default function Magnetic({ children, strength = 0.35, className = '', as: Tag = 'div' }) {
  const ref = useRef(null)

  useGSAP(
    () => {
      if (isTouch()) return
      const el = ref.current
      const inner = el.firstElementChild
      const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.35)' })
      const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.35)' })
      const ixTo = inner && gsap.quickTo(inner, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.35)' })
      const iyTo = inner && gsap.quickTo(inner, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.35)' })
      const move = (e) => {
        const r = el.getBoundingClientRect()
        const x = e.clientX - (r.left + r.width / 2)
        const y = e.clientY - (r.top + r.height / 2)
        xTo(x * strength)
        yTo(y * strength)
        ixTo?.(x * strength * 0.35)
        iyTo?.(y * strength * 0.35)
      }
      const leave = () => {
        xTo(0); yTo(0); ixTo?.(0); iyTo?.(0)
      }
      el.addEventListener('mousemove', move)
      el.addEventListener('mouseleave', leave)
      return () => {
        el.removeEventListener('mousemove', move)
        el.removeEventListener('mouseleave', leave)
      }
    },
    { scope: ref },
  )

  return (
    <Tag ref={ref} className={`magnetic ${className}`}>
      {children}
    </Tag>
  )
}
