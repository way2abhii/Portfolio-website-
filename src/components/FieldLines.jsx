import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'

/**
 * A field of iron filings. Every needle turns toward the cursor like a
 * compass; clicking emits a shockwave that ripples through the field.
 */
export default function FieldLines({ spacing = 30, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let w, h, dpr, pts = []
    const mouse = { x: -9999, y: -9999, active: false }
    const pulses = []

    const build = () => {
      dpr = Math.min(window.devicePixelRatio, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      pts = []
      const cols = Math.ceil(w / spacing) + 1
      const rows = Math.ceil(h / spacing) + 1
      const ox = (w - (cols - 1) * spacing) / 2
      const oy = (h - (rows - 1) * spacing) / 2
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) pts.push({ x: ox + x * spacing, y: oy + y * spacing, a: Math.random() * Math.PI, l: 4, hot: 0 })
    }
    build()
    const ro = new ResizeObserver(build)
    ro.observe(canvas)

    const local = (e) => {
      const r = canvas.getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top]
    }
    const move = (e) => {
      ;[mouse.x, mouse.y] = local(e)
      mouse.active = true
    }
    const leave = () => (mouse.active = false)
    const click = (e) => {
      const [x, y] = local(e)
      pulses.push({ x, y, r: 0 })
    }
    const host = canvas.parentElement
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    host.addEventListener('pointerdown', click)

    let visible = false
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)

    const styles = getComputedStyle(document.documentElement)
    let t = 0
    const tick = () => {
      if (!visible) return
      t += 0.006
      const fg = styles.getPropertyValue('--fg').trim() || '#ECE8E1'
      const accent = styles.getPropertyValue('--accent').trim() || '#FF5C28'
      // idle attractor drifts on a lissajous when the cursor is away
      const ax = mouse.active ? mouse.x : w * (0.5 + Math.sin(t * 1.3) * 0.32)
      const ay = mouse.active ? mouse.y : h * (0.5 + Math.cos(t * 0.9) * 0.3)
      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].r += 9
        if (pulses[i].r > Math.hypot(w, h)) pulses.splice(i, 1)
      }
      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = 'round'
      ctx.lineWidth = 1.1
      ctx.beginPath()
      const hotList = []
      for (const p of pts) {
        const dx = ax - p.x
        const dy = ay - p.y
        const dist = Math.hypot(dx, dy)
        let target = Math.atan2(dy, dx)
        let len = 3 + Math.max(0, 1 - dist / 420) * 13
        p.hot *= 0.92
        for (const pu of pulses) {
          const band = Math.abs(Math.hypot(p.x - pu.x, p.y - pu.y) - pu.r)
          if (band < 40) {
            p.hot = Math.max(p.hot, 1 - band / 40)
            target = Math.atan2(p.y - pu.y, p.x - pu.x) + Math.PI / 2
          }
        }
        len += p.hot * 12
        let diff = target - p.a
        diff = Math.atan2(Math.sin(diff), Math.cos(diff))
        p.a += diff * 0.12
        p.l += (len - p.l) * 0.15
        const cx = Math.cos(p.a) * p.l * 0.5
        const cy = Math.sin(p.a) * p.l * 0.5
        if (p.hot > 0.15) hotList.push([p.x - cx, p.y - cy, p.x + cx, p.y + cy])
        else {
          ctx.moveTo(p.x - cx, p.y - cy)
          ctx.lineTo(p.x + cx, p.y + cy)
        }
      }
      ctx.strokeStyle = fg
      ctx.globalAlpha = 0.42
      ctx.stroke()
      if (hotList.length) {
        ctx.beginPath()
        for (const [a, b, c, d] of hotList) {
          ctx.moveTo(a, b)
          ctx.lineTo(c, d)
        }
        ctx.strokeStyle = accent
        ctx.globalAlpha = 1
        ctx.lineWidth = 1.6
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }
    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      ro.disconnect()
      io.disconnect()
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
      host.removeEventListener('pointerdown', click)
    }
  }, [spacing])

  return <canvas ref={ref} className={`field ${className}`} aria-hidden="true" />
}
