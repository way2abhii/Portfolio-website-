// ─────────────────────────────────────────────────────────────
//  Spider-web geometry, shared by the SVG webs (preloader, corner
//  webs, the web-shooter) and the canvas artwork. Plain numbers only,
//  so it runs on the main thread and inside the art Web Worker.
// ─────────────────────────────────────────────────────────────
export const TAU = Math.PI * 2

export function rng(seed = 1) {
  let a = (seed * 2654435761) >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * An orb web: spokes out from a hub, and rings of silk that sag towards
 * the hub between each pair of spokes. `sweep` < 2π makes a partial web
 * (a corner web), whose two outer spokes stay pinned to the edges.
 * Each ring segment is [x0, y0, controlX, controlY, x1, y1].
 */
export function webGeometry({ cx = 0, cy = 0, r = 100, spokes = 12, rings = 7, start = 0, sweep = TAU, sag = 0.14, jitter = 0.3, seed = 1 } = {}) {
  const rand = rng(seed)
  const closed = sweep >= TAU - 1e-6
  const n = Math.max(3, spokes)
  const step = sweep / (closed ? n : n - 1)
  const angles = Array.from({ length: n }, (_, i) => {
    const pinned = !closed && (i === 0 || i === n - 1)
    return start + step * i + (pinned ? 0 : (rand() - 0.5) * jitter * step)
  })
  const ends = angles.map((a) => {
    const l = r * (0.86 + rand() * 0.14)
    return [cx + Math.cos(a) * l, cy + Math.sin(a) * l]
  })
  const rings_ = []
  for (let k = 1; k <= rings; k++) {
    const base = Math.pow(k / (rings + 0.5), 1.08)
    const rr = angles.map(() => r * base * (0.93 + rand() * 0.1))
    const ring = []
    const count = closed ? n : n - 1
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % n
      const a0 = angles[i]
      const a1 = closed && j === 0 ? angles[0] + TAU : angles[j]
      const am = (a0 + a1) / 2
      // a quadratic control point pulled in past the chord makes the silk sag
      const rm = ((rr[i] + rr[j]) / 2) * Math.cos((a1 - a0) / 2) * (1 - sag)
      ring.push([cx + Math.cos(a0) * rr[i], cy + Math.sin(a0) * rr[i], cx + Math.cos(am) * rm, cy + Math.sin(am) * rm, cx + Math.cos(a1) * rr[j], cy + Math.sin(a1) * rr[j]])
    }
    rings_.push(ring)
  }
  return { cx, cy, ends, rings: rings_ }
}

const f = (n) => Math.round(n * 10) / 10

/** SVG path strings: one per spoke and one per ring, so each can draw itself in. */
export function webPaths(g) {
  return {
    spokes: g.ends.map(([x, y]) => `M${f(g.cx)} ${f(g.cy)}L${f(x)} ${f(y)}`),
    rings: g.rings.map((ring) => ring.map(([x0, y0, qx, qy, x1, y1], i) => `${i ? '' : `M${f(x0)} ${f(y0)}`}Q${f(qx)} ${f(qy)} ${f(x1)} ${f(y1)}`).join('')),
  }
}

/** Stroke a web into a canvas 2D context with its current stroke style. */
export function strokeWeb(ctx, g) {
  ctx.beginPath()
  for (const [x, y] of g.ends) {
    ctx.moveTo(g.cx, g.cy)
    ctx.lineTo(x, y)
  }
  for (const ring of g.rings)
    ring.forEach(([x0, y0, qx, qy, x1, y1], i) => {
      if (!i) ctx.moveTo(x0, y0)
      ctx.quadraticCurveTo(qx, qy, x1, y1)
    })
  ctx.stroke()
}

// The spider emblem, on a 64-unit grid: four legs a side, head, abdomen.
export const SPIDER_LEGS = [
  [29, 21, 23, 13, 21, 3],
  [28.5, 25, 17, 20, 9, 9],
  [28, 31, 16, 36, 7, 47],
  [29, 36, 22, 46, 20, 60],
]
export const SPIDER_LEGS_D = SPIDER_LEGS.map(([a, b, c, d, e, g]) => `M${a} ${b}L${c} ${d}L${e} ${g}M${64 - a} ${b}L${64 - c} ${d}L${64 - e} ${g}`).join('')
export const SPIDER_BODY_D = 'M32 27c4.6 0 6.6 5.6 6.6 11.4S35.6 52 32 52s-6.6-7.8-6.6-13.6S27.4 27 32 27Z'

/** Paint the spider emblem centred on (x, y), `size` px tall. */
export function paintSpider(ctx, x, y, size, color, rot = 0) {
  const s = size / 64
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.scale(s, s)
  ctx.translate(-32, -32)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = 3.6
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  for (const [a, b, c, d, e, g] of SPIDER_LEGS) {
    ctx.moveTo(a, b)
    ctx.lineTo(c, d)
    ctx.lineTo(e, g)
    ctx.moveTo(64 - a, b)
    ctx.lineTo(64 - c, d)
    ctx.lineTo(64 - e, g)
  }
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(32, 22.5, 4.2, 4.6, 0, 0, TAU)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(32, 27)
  ctx.bezierCurveTo(36.6, 27, 38.6, 32.6, 38.6, 38.4)
  ctx.bezierCurveTo(38.6, 44.2, 35.6, 52, 32, 52)
  ctx.bezierCurveTo(28.4, 52, 25.4, 44.2, 25.4, 38.4)
  ctx.bezierCurveTo(25.4, 32.6, 27.4, 27, 32, 27)
  ctx.fill()
  ctx.restore()
}
