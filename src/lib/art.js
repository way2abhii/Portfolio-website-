// ─────────────────────────────────────────────────────────────
//  Generative art scheduler. Every "image" in the template is painted
//  procedurally from { style, palette, seed } — in a pool of Web Workers
//  when OffscreenCanvas is available, otherwise in idle main-thread time.
//  Pass a real `src` to <Media> to swap in photography.
// ─────────────────────────────────────────────────────────────
import { palettes, paint } from './art-core'

export { palettes, artStyles } from './art-core'

const cache = new Map()
const waiting = new Map()
const queue = []
const keyOf = ({ style, palette, seed = 1, w = 1200, h = 1500 }) => `${style}|${palette}|${seed}|${w}|${h}`
const norm = (s) => ({ style: s.style, palette: s.palette, seed: s.seed ?? 1, w: s.w ?? 1200, h: s.h ?? 1500 })

let useWorkers =
  typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && 'convertToBlob' in OffscreenCanvas.prototype
const POOL = Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 4) - 2))
const workers = []

function resolve(key, url) {
  cache.set(key, url)
  ;(waiting.get(key) || []).forEach((cb) => cb(url))
  waiting.delete(key)
}

function spawn() {
  const entry = { busy: false, w: new Worker(new URL('./art.worker.js', import.meta.url), { type: 'module' }) }
  entry.w.onmessage = ({ data }) => {
    entry.busy = false
    resolve(data.id, data.blob ? URL.createObjectURL(data.blob) : null)
    if (data.error) console.error('[art] worker failed', data.id, data.error)
    dispatch()
  }
  entry.w.onerror = (e) => {
    // module workers unsupported → fall back to the main thread for everything pending
    e.preventDefault?.()
    useWorkers = false
    if (entry.key) queue.unshift(entry.spec)
    workers.forEach((x) => x.w.terminate())
    workers.length = 0
    dispatch()
  }
  workers.push(entry)
  return entry
}

let mainBusy = false
function dispatchMain() {
  if (mainBusy || !queue.length) return
  mainBusy = true
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 16))
  idle(
    () => {
      const spec = queue.shift()
      const key = keyOf(spec)
      if (!cache.has(key)) {
        try {
          const c = document.createElement('canvas')
          c.width = spec.w
          c.height = spec.h
          paint(c, spec)
          resolve(key, c.toDataURL('image/jpeg', 0.86))
        } catch (err) {
          console.error('[art] failed to paint', spec, err)
          resolve(key, null)
        }
      } else resolve(key, cache.get(key))
      mainBusy = false
      dispatchMain()
    },
    { timeout: 140 },
  )
}

function dispatch() {
  if (!useWorkers) return dispatchMain()
  while (queue.length) {
    const free = workers.find((x) => !x.busy) || (workers.length < POOL ? spawn() : null)
    if (!free) return
    const spec = queue.shift()
    const key = keyOf(spec)
    if (cache.has(key)) {
      resolve(key, cache.get(key))
      continue
    }
    free.busy = true
    free.key = key
    free.spec = spec
    free.w.postMessage({ id: key, spec })
  }
}

export function requestArt(spec, cb, priority = false) {
  const s = norm(spec)
  const key = keyOf(s)
  if (cache.has(key)) return cb(cache.get(key))
  if (!waiting.has(key)) {
    waiting.set(key, [])
    priority ? queue.unshift(s) : queue.push(s)
  }
  waiting.get(key).push(cb)
  dispatch()
}

/** Move an already-queued artwork to the front (e.g. it just scrolled into view). */
export function bumpArt(spec) {
  const key = keyOf(norm(spec))
  const i = queue.findIndex((q) => keyOf(q) === key)
  if (i > 0) queue.unshift(queue.splice(i, 1)[0])
}

export const artBg = (spec) => (palettes[spec?.palette] || palettes.ember)[0]
