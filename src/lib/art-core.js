// ─────────────────────────────────────────────────────────────
//  Generative art core — pure canvas 2D, runs on the main thread or
//  inside a Web Worker (OffscreenCanvas). Every "image" in the template is painted
//  procedurally from { style, palette, seed } so the template ships
//  with zero stock assets. Pass a real `src` to <Media> to swap in photos.
// ─────────────────────────────────────────────────────────────
import { TAU, webGeometry, strokeWeb, paintSpider } from './web'

export const palettes = {
  ember: ['#0C0A0A', '#FF5C28', '#FFC2A1', '#3A1D14'],
  tide: ['#0A1014', '#5FB3C9', '#DCEFEA', '#16323D'],
  moss: ['#10130E', '#A3B86C', '#ECE9CB', '#2C3A22'],
  bone: ['#E9E4DA', '#151413', '#C7B59C', '#8A7F72'],
  violet: ['#0D0B14', '#8C6CFF', '#F0E9FF', '#2A2147'],
  sand: ['#D8CAB3', '#221D1A', '#F4EDE1', '#A9553A'],
  cobalt: ['#E8EBEE', '#2140FF', '#0B0B0F', '#A9B6FF'],
  rust: ['#170D09', '#D9572B', '#F2DEC6', '#5A2C1A'],
  ink: ['#08080A', '#ECE8E1', '#E62429', '#232328'],
  // Spider palettes: [background, main, highlight, glow]
  spidey: ['#07080F', '#E62429', '#ECE8E1', '#1B2A6B'],
  suit: ['#060B1F', '#2B5BFF', '#ECE8E1', '#7A0F1A'],
  comic: ['#ECE8E1', '#E62429', '#0A0B12', '#2B5BFF'],
  noir: ['#0A0B12', '#ECE8E1', '#E62429', '#1A1D2B'],
}

/* ---------- seeded utilities ---------- */
function mulberry(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeNoise(rand) {
  const p = new Uint8Array(512)
  const perm = [...Array(256).keys()]
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[perm[i], perm[j]] = [perm[j], perm[i]]
  }
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255]
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10)
  const lerp = (a, b, t) => a + (b - a) * t
  const grad = (h, x, y) => {
    const u = h & 1 ? x : -x
    const v = h & 2 ? y : -y
    return (h & 4 ? u + v : u - v) * 0.7
  }
  return (x, y) => {
    const X = Math.floor(x) & 255
    const Y = Math.floor(y) & 255
    x -= Math.floor(x)
    y -= Math.floor(y)
    const u = fade(x)
    const v = fade(y)
    const a = p[X] + Y
    const b = p[X + 1] + Y
    return lerp(lerp(grad(p[a], x, y), grad(p[b], x - 1, y), u), lerp(grad(p[a + 1], x, y - 1), grad(p[b + 1], x - 1, y - 1), u), v)
  }
}

const hexA = (hex, a) => {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

const makeCanvas = (w, h) => {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

let grainPattern = null
function grain(ctx, w, h, amount = 0.07) {
  if (!grainPattern) {
    const g = makeCanvas(192, 192)
    const gx = g.getContext('2d')
    const img = gx.createImageData(192, 192)
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v
      img.data[i + 3] = 255
    }
    gx.putImageData(img, 0, 0)
    grainPattern = g
  }
  ctx.save()
  ctx.globalAlpha = amount
  ctx.globalCompositeOperation = 'overlay'
  ctx.fillStyle = ctx.createPattern(grainPattern, 'repeat')
  ctx.fillRect(0, 0, w, h)
  ctx.restore()
}

function glow(ctx, x, y, r, color, a = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, hexA(color, a))
  g.addColorStop(1, hexA(color, 0))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
}

const clamp01 = (v) => Math.max(0, Math.min(1, v))

/** Comic-book Ben-Day dots on a 45° screen; `size(u, v)` gives 0–1 dot size at a normalised point. */
function halftone(ctx, w, h, color, cell, size) {
  const ca = Math.SQRT1_2
  const diag = Math.hypot(w, h) / 2 + cell
  ctx.fillStyle = color
  ctx.beginPath()
  for (let v = -diag; v < diag; v += cell)
    for (let u = -diag; u < diag; u += cell) {
      const x = w / 2 + (u - v) * ca
      const y = h / 2 + (u + v) * ca
      if (x < -cell || y < -cell || x > w + cell || y > h + cell) continue
      const rr = size(x / w, y / h) * cell * 0.52
      if (rr < 0.4) continue
      ctx.moveTo(x + rr, y)
      ctx.arc(x, y, rr, 0, TAU)
    }
  ctx.fill()
}

/** A jagged comic starburst, the shape behind every "POW!". */
function starburst(ctx, cx, cy, r0, r1, spikes, r) {
  ctx.beginPath()
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * TAU + (r() - 0.5) * 0.08
    const rr = (i % 2 ? r0 : r1) * (0.82 + r() * 0.32)
    const x = cx + Math.cos(a) * rr
    const y = cy + Math.sin(a) * rr
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
  }
  ctx.closePath()
}

/* ---------- styles ---------- */
const styles = {
  flow(ctx, w, h, r, n, [bg, c1, c2, c3]) {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    glow(ctx, w * 0.6, h * 0.45, w * 0.8, c3, 0.9)
    const f = 0.0016 + r() * 0.001
    const s = w / 1200
    ctx.lineCap = 'round'
    for (let i = 0; i < 1500; i++) {
      let x = r() * w
      let y = r() * h
      ctx.beginPath()
      ctx.moveTo(x, y)
      const steps = 40 + r() * 70
      for (let k = 0; k < steps; k++) {
        const a = n(x * f, y * f) * Math.PI * 3.2
        x += Math.cos(a) * 4 * s
        y += Math.sin(a) * 4 * s
        ctx.lineTo(x, y)
      }
      const pick = r()
      ctx.strokeStyle = hexA(pick > 0.82 ? c2 : c1, 0.08 + r() * 0.35)
      ctx.lineWidth = (0.5 + r() * 1.8) * s
      ctx.stroke()
    }
  },

  ridges(ctx, w, h, r, n, [bg, c1, c2, c3]) {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    glow(ctx, w / 2, h * 0.55, w * 0.7, c3, 0.8)
    const lines = 62
    const top = h * 0.16
    const span = h * 0.72
    const s = w / 1200
    for (let i = 0; i < lines; i++) {
      const y0 = top + (i / lines) * span
      ctx.beginPath()
      ctx.moveTo(0, y0)
      for (let x = 0; x <= w; x += 5 * s) {
        const d = (x - w / 2) / (w * 0.22)
        const env = Math.exp(-d * d)
        const v = Math.abs(n(x * 0.006 / s, i * 0.35)) + Math.abs(n(x * 0.02 / s, i * 0.9)) * 0.35
        ctx.lineTo(x, y0 - env * v * h * 0.22)
      }
      ctx.lineTo(w, h)
      ctx.lineTo(0, h)
      ctx.closePath()
      ctx.fillStyle = bg
      ctx.fill()
      ctx.strokeStyle = i % 9 === 4 ? c1 : hexA(c2, 0.85)
      ctx.lineWidth = (i % 9 === 4 ? 2.2 : 1.1) * s
      ctx.stroke()
    }
  },

  eclipse(ctx, w, h, r, n, [bg, c1, c2, c3]) {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, bg)
    g.addColorStop(1, c2)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    const cx = w * (0.4 + r() * 0.2)
    const cy = h * 0.42
    const R = w * 0.3
    glow(ctx, cx, cy, R * 2.4, c3, 0.55)
    ctx.fillStyle = c3
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = c1
    ctx.beginPath()
    ctx.arc(cx + R * 0.32, cy - R * 0.12, R * 0.96, 0, Math.PI * 2)
    ctx.fill()
    // halftone field
    const step = w / 64
    for (let y = h * 0.66; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const t = (y - h * 0.66) / (h * 0.34)
        const rad = step * 0.48 * t * (0.6 + 0.4 * (n(x * 0.004, y * 0.004) + 0.5))
        ctx.fillStyle = hexA(c1, 0.9)
        ctx.beginPath()
        ctx.arc(x + step / 2, y, Math.max(0, rad), 0, Math.PI * 2)
        ctx.fill()
      }
    }
  },

  bauhaus(ctx, w, h, r, n, pal) {
    const [bg] = pal
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    const cols = 4
    const rows = Math.round((h / w) * cols)
    const cw = w / cols
    const ch = h / rows
    const cols2 = pal.slice(1)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = x * cw
        const py = y * ch
        const t = Math.floor(r() * 6)
        const c = cols2[Math.floor(r() * cols2.length)]
        ctx.fillStyle = r() > 0.75 ? cols2[(cols2.indexOf(c) + 1) % cols2.length] : bg
        ctx.fillRect(px, py, cw, ch)
        ctx.fillStyle = c
        ctx.beginPath()
        if (t === 0) ctx.arc(px + cw / 2, py + ch / 2, Math.min(cw, ch) * 0.42, 0, Math.PI * 2)
        else if (t === 1) {
          ctx.moveTo(px, py + ch)
          ctx.arc(px, py + ch, Math.min(cw, ch), -Math.PI / 2, 0)
        } else if (t === 2) {
          ctx.moveTo(px, py + ch / 2)
          ctx.arc(px + cw / 2, py + ch / 2, cw / 2, Math.PI, 0)
        } else if (t === 3) {
          ctx.moveTo(px, py)
          ctx.lineTo(px + cw, py + ch)
          ctx.lineTo(px, py + ch)
        } else if (t === 4) ctx.rect(px + cw * 0.18, py + ch * 0.18, cw * 0.64, ch * 0.64)
        else {
          ctx.moveTo(px + cw, py)
          ctx.arc(px + cw, py, Math.min(cw, ch), Math.PI / 2, Math.PI)
        }
        ctx.fill()
      }
    }
  },

  rings(ctx, w, h, r, n, [bg, c1, c2, c3]) {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    glow(ctx, w * 0.3, h * 0.7, w, c3, 0.9)
    const cx = w * (0.35 + r() * 0.3)
    const cy = h * (0.35 + r() * 0.3)
    const s = w / 1200
    for (let i = 1; i < 130; i++) {
      const R = i * 9 * s
      ctx.beginPath()
      for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.03) {
        const k = 1 + n(Math.cos(a) * 1.4 + i * 0.03, Math.sin(a) * 1.4) * 0.45
        const x = cx + Math.cos(a) * R * k
        const y = cy + Math.sin(a) * R * k
        a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.strokeStyle = i % 12 === 0 ? c1 : hexA(c2, 0.42)
      ctx.lineWidth = (i % 12 === 0 ? 2.4 : 1) * s
      ctx.stroke()
    }
  },

  arches(ctx, w, h, r, n, [bg, c1, c2, c3]) {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    const vx = w / 2
    const vy = h * 0.58
    const count = 9
    for (let i = count; i >= 0; i--) {
      const t = Math.pow(i / count, 1.6)
      const aw = w * (0.12 + t * 0.95)
      const ah = h * (0.16 + t * 1.05)
      const x = vx - aw / 2
      const y = vy - ah * 0.62
      const shade = i / count
      ctx.fillStyle = i % 2 ? hexA(c3, 0.25 + shade * 0.6) : hexA(c2, 0.5 + shade * 0.5)
      ctx.beginPath()
      ctx.moveTo(x, y + ah)
      ctx.lineTo(x, y + aw / 2)
      ctx.arc(x + aw / 2, y + aw / 2, aw / 2, Math.PI, 0)
      ctx.lineTo(x + aw, y + ah)
      ctx.closePath()
      ctx.fill()
    }
    // the light at the end
    const lw = w * 0.12
    ctx.fillStyle = c1
    ctx.beginPath()
    ctx.moveTo(vx - lw / 2, vy + h * 0.08)
    ctx.lineTo(vx - lw / 2, vy - h * 0.1 + lw / 2)
    ctx.arc(vx, vy - h * 0.1 + lw / 2, lw / 2, Math.PI, 0)
    ctx.lineTo(vx + lw / 2, vy + h * 0.08)
    ctx.fill()
    const floor = ctx.createLinearGradient(0, vy, 0, h)
    floor.addColorStop(0, hexA(c1, 0))
    floor.addColorStop(1, hexA(c1, 0.18))
    ctx.fillStyle = floor
    ctx.fillRect(0, vy, w, h - vy)
  },

  aura(ctx, w, h, r, n, [bg, c1, c2, c3]) {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    ;[c1, c3, c2, c1, c3].forEach((c, i) => {
      const x = w * (0.15 + r() * 0.7)
      const y = h * (0.15 + r() * 0.7)
      const rx = w * (0.3 + r() * 0.35)
      const ry = h * (0.2 + r() * 0.3)
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(r() * Math.PI)
      ctx.scale(1, ry / rx)
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
      const a = i === 2 ? 0.5 : 0.85
      g.addColorStop(0, hexA(c, a))
      g.addColorStop(0.45, hexA(c, a * 0.5))
      g.addColorStop(1, hexA(c, 0))
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(0, 0, rx, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    })
    ctx.strokeStyle = hexA(c2, 0.12)
    ctx.lineWidth = 1
    const step = w / 12
    for (let x = step; x < w; x += step) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
  },

  spectral(ctx, w, h, r, n, [bg, c1, c2, c3]) {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    let x = 0
    const pal = [c1, c2, c3, bg]
    while (x < w) {
      const sw = (4 + Math.pow(r(), 3) * 90) * (w / 1200)
      const v = n(x * 0.004, 0.5) + 0.5
      const g = ctx.createLinearGradient(0, 0, 0, h)
      const idx = Math.floor(v * pal.length)
      const c = pal[((idx % pal.length) + pal.length) % pal.length]
      g.addColorStop(0, hexA(c, 0.15))
      g.addColorStop(0.5 + (r() - 0.5) * 0.5, hexA(c, 1))
      g.addColorStop(1, hexA(c, 0.1))
      ctx.fillStyle = g
      ctx.fillRect(x, 0, sw, h)
      x += sw + r() * 3
    }
    glow(ctx, w / 2, h / 2, w * 0.5, c2, 0.35)
  },

  portrait(ctx, w, h, r, n, [bg, c1, c2, c3]) {
    // abstract bust silhouette — a stand-in for team photography
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, bg)
    g.addColorStop(1, c3)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    glow(ctx, w * 0.7, h * 0.25, w * 0.7, c2, 0.5)
    const cx = w * (0.46 + r() * 0.08)
    ctx.fillStyle = hexA(c1, 0.92)
    ctx.beginPath()
    ctx.ellipse(cx, h * 0.4, w * 0.17, h * 0.15, (r() - 0.5) * 0.3, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(cx - w * 0.08, h * 0.5)
    ctx.lineTo(cx + w * 0.08, h * 0.5)
    ctx.lineTo(cx + w * 0.1, h * 0.62)
    ctx.quadraticCurveTo(cx + w * 0.48, h * 0.66, cx + w * 0.52, h)
    ctx.lineTo(cx - w * 0.52, h)
    ctx.quadraticCurveTo(cx - w * 0.48, h * 0.66, cx - w * 0.1, h * 0.62)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = hexA(c2, 0.35)
    ctx.lineWidth = w / 600
    for (let i = 0; i < 22; i++) {
      ctx.beginPath()
      ctx.arc(cx, h * 0.4, w * (0.2 + i * 0.03), Math.PI * 1.1, Math.PI * 1.9)
      ctx.stroke()
    }
  },

  /* ---------- spider styles ---------- */

  // an orb web catching the light, Ben-Day dots in the corner, a spider on its line
  web(ctx, w, h, r, n, [bg, c1, c2, c3]) {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    glow(ctx, w * 0.25, h * 0.85, w * 1.1, c3, 0.9)
    const cx = w * (0.32 + r() * 0.36)
    const cy = h * (0.28 + r() * 0.24)
    glow(ctx, cx, cy, w * 0.55, c1, 0.32)
    const corner = r() > 0.5 ? [0.92, 0.92] : [0.08, 0.95]
    halftone(ctx, w, h, hexA(c1, 0.5), w / 64, (u, v) => clamp01(1 - Math.hypot(u - corner[0], v - corner[1]) * 1.7))
    const g = webGeometry({ cx, cy, r: Math.hypot(w, h) * 0.78, spokes: 15 + Math.floor(r() * 5), rings: 12 + Math.floor(r() * 4), sag: 0.12 + r() * 0.1, jitter: 0.6, seed: Math.floor(r() * 1e6) })
    ctx.lineCap = 'round'
    ctx.strokeStyle = hexA(c2, 0.6)
    ctx.lineWidth = w / 640
    strokeWeb(ctx, g)
    ctx.fillStyle = hexA(c2, 0.9)
    for (const ring of g.rings)
      for (const s of ring)
        if (r() > 0.9) {
          ctx.beginPath()
          ctx.arc(s[0], s[1], w * (0.002 + r() * 0.003), 0, TAU)
          ctx.fill()
        }
    const sx = cx + (r() - 0.5) * w * 0.24
    const sy = cy + h * (0.12 + r() * 0.14)
    ctx.strokeStyle = hexA(c2, 0.75)
    ctx.lineWidth = w / 900
    ctx.beginPath()
    ctx.moveTo(sx, 0)
    ctx.lineTo(sx, sy)
    ctx.stroke()
    paintSpider(ctx, sx, sy + w * 0.04, w * 0.09, c1, Math.PI)
  },

  // the city at night under a halftone moon, web-lines strung between the rooftops
  skyline(ctx, w, h, r, n, [bg, c1, c2, c3]) {
    const sky = ctx.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, bg)
    sky.addColorStop(1, c3)
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)
    const mx = w * (0.28 + r() * 0.44)
    const my = h * (0.16 + r() * 0.16)
    const mr = w * (0.17 + r() * 0.08)
    glow(ctx, mx, my, mr * 2.8, c1, 0.42)
    ctx.save()
    ctx.beginPath()
    ctx.arc(mx, my, mr, 0, TAU)
    ctx.fillStyle = hexA(c1, 0.72)
    ctx.fill()
    ctx.clip()
    halftone(ctx, w, h, hexA(c2, 0.55), w / 52, (u, v) => clamp01(1 - Math.hypot(u * w - (mx - mr * 0.4), v * h - (my - mr * 0.4)) / (mr * 1.7)))
    ctx.restore()

    const roofs = []
    const layer = (base, amp, minW, maxW, fill, lit, keep) => {
      let x = -r() * w * maxW
      while (x < w) {
        const bw = w * (minW + r() * (maxW - minW))
        const bh = h * (base + r() * amp) * (r() > 0.86 ? 1.4 : 1)
        const top = h - bh
        ctx.fillStyle = fill
        ctx.fillRect(x, top, bw - w * 0.005, bh)
        if (r() > 0.7) ctx.fillRect(x + bw * 0.46, top - bh * 0.14, Math.max(2, bw * 0.05), bh * 0.14)
        if (keep) roofs.push([x + bw / 2, top])
        ctx.fillStyle = lit
        const cols = 4 + Math.floor(r() * 3)
        const cw = (bw - w * 0.005) / cols
        for (let wy = top + cw * 0.7; wy < h - cw; wy += cw * 1.25)
          for (let k = 0; k < cols; k++) if (r() > 0.66) ctx.fillRect(x + k * cw + cw * 0.3, wy, cw * 0.4, cw * 0.55)
        x += bw
      }
    }
    layer(0.3, 0.22, 0.07, 0.13, hexA(bg, 0.7), hexA(c2, 0.22), false)
    layer(0.16, 0.2, 0.1, 0.2, bg, hexA(c2, 0.45), true)

    // a web-line swing: silk strung from off-canvas above down to a rooftop, and a spider riding it
    ctx.strokeStyle = hexA(c2, 0.7)
    ctx.lineWidth = w / 700
    for (let i = 0; i < 3; i++) {
      const [rx, ry] = roofs[Math.floor(r() * roofs.length)] || [w / 2, h * 0.7]
      const ax = rx + (r() - 0.5) * w * 0.9
      ctx.beginPath()
      ctx.moveTo(ax, -h * 0.05)
      ctx.quadraticCurveTo((ax + rx) / 2, ry * 0.55 + h * 0.1, rx, ry)
      ctx.stroke()
      if (!i) paintSpider(ctx, (ax + rx) / 2, ry * 0.42 + h * 0.06, w * 0.05, c1, Math.atan2(ry, rx - ax) - Math.PI / 2)
    }
  },

  // a comic panel exploding: speed rays, halftone, a "POW" starburst with the emblem at its heart
  burst(ctx, w, h, r, n, [bg, c1, c2, c3]) {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    const cx = w * (0.38 + r() * 0.24)
    const cy = h * (0.38 + r() * 0.24)
    const R = Math.hypot(w, h)
    const rays = 30 + Math.floor(r() * 18)
    ctx.fillStyle = hexA(c1, 0.16)
    for (let i = 0; i < rays; i++) {
      const a0 = (i / rays) * TAU
      const a1 = a0 + (TAU / rays) * (0.3 + r() * 0.35)
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R)
      ctx.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R)
      ctx.closePath()
      ctx.fill()
    }
    halftone(ctx, w, h, hexA(c1, 0.55), w / 46, (u, v) => clamp01(Math.hypot(u - cx / w, (v - cy / h) * (h / w)) * 1.6 - 0.25))
    const ink = w / 90
    starburst(ctx, cx, cy, w * 0.22, w * 0.4, 13 + Math.floor(r() * 5), r)
    ctx.fillStyle = c3
    ctx.fill()
    ctx.lineJoin = 'round'
    ctx.lineWidth = ink
    ctx.strokeStyle = c2
    ctx.stroke()
    starburst(ctx, cx, cy, w * 0.13, w * 0.24, 11, r)
    ctx.fillStyle = c1
    ctx.fill()
    ctx.lineWidth = ink * 0.7
    ctx.stroke()
    paintSpider(ctx, cx, cy, w * 0.2, bg, (r() - 0.5) * 0.4)
  },

  // spider-sense: zig-zag tingles flaring out above the emblem, radar rings, a glow
  sense(ctx, w, h, r, n, [bg, c1, c2, c3]) {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    const cx = w * 0.5
    const cy = h * (0.56 + r() * 0.1)
    glow(ctx, cx, cy, w * 1.0, c3, 0.95)
    glow(ctx, cx, cy, w * 0.38, c1, 0.55)
    ctx.strokeStyle = hexA(c2, 0.09)
    ctx.lineWidth = w / 900
    for (let i = 1; i < 16; i++) {
      ctx.beginPath()
      ctx.arc(cx, cy, i * w * 0.065, 0, TAU)
      ctx.stroke()
    }
    halftone(ctx, w, h, hexA(c1, 0.3), w / 58, (u, v) => clamp01((v - 0.62) * 2.4))
    const count = 9 + Math.floor(r() * 4)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (let i = 0; i < count; i++) {
      const a = -Math.PI + ((i + 0.5) / count) * Math.PI + (r() - 0.5) * 0.12
      const r0 = w * (0.18 + r() * 0.04)
      const r1 = r0 + w * (0.16 + r() * 0.14)
      const kinks = 5 + Math.floor(r() * 3)
      const amp = w * 0.014
      const pts = []
      for (let k = 0; k <= kinks; k++) {
        const rr = r0 + ((r1 - r0) * k) / kinks
        const off = k && k < kinks ? (k % 2 ? amp : -amp) : 0
        pts.push([cx + Math.cos(a) * rr - Math.sin(a) * off, cy + Math.sin(a) * rr + Math.cos(a) * off])
      }
      for (const [col, lw] of [[hexA(c2, 0.25), w / 50], [c1, w / 110]]) {
        ctx.strokeStyle = col
        ctx.lineWidth = lw
        ctx.beginPath()
        pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
        ctx.stroke()
      }
    }
    paintSpider(ctx, cx, cy, w * 0.22, c2)
  },
}

export const artStyles = Object.keys(styles)

/** Paint `spec` into any 2D-capable canvas (HTMLCanvasElement or OffscreenCanvas). */
export function paint(canvas, { style = 'flow', palette = 'ember', seed = 1 }) {
  const { width: w, height: h } = canvas
  const ctx = canvas.getContext('2d')
  const rand = mulberry(seed * 9973 + style.length * 131)
  const noise = makeNoise(rand)
  ;(styles[style] || styles.flow)(ctx, w, h, rand, noise, palettes[palette] || palettes.spidey)
  grain(ctx, w, h)
}
