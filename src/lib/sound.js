// ─────────────────────────────────────────────────────────────
//  Synthesised sound design — no audio files. Off by default; the
//  visitor's choice is remembered and restored on their first gesture.
//    sound.play('hover' | 'click' | 'tink' | 'whoosh' | 'thwip')
// ─────────────────────────────────────────────────────────────
let ctx = null
let master = null
let noiseBuf = null
let ambientKind = null
let ambientOn = false
let on = false
const subs = new Set()

function boot() {
  if (ctx) return
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const d = noiseBuf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
}

const env = (g, t, peak, attack, decay) => {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
}

function tone(type, f0, f1, peak, dur) {
  const t = ctx.currentTime
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(f0, t)
  o.frequency.exponentialRampToValueAtTime(f1, t + dur)
  env(g, t, peak, 0.004, dur)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + dur + 0.05)
}

const voices = {
  hover: () => tone('sine', 2300, 1500, 0.018, 0.06),
  click: () => tone('triangle', 540, 240, 0.05, 0.1),
  // struck stoneware: inharmonic partials with staggered decay
  tink: () => {
    const t = ctx.currentTime
    const f = 1150 * (0.97 + Math.random() * 0.06)
    ;[[1, 0.11, 1.1], [2.76, 0.05, 0.6], [5.4, 0.025, 0.35], [8.93, 0.012, 0.2]].forEach(([m, peak, dur]) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = f * m
      env(g, t, peak, 0.002, dur)
      o.connect(g).connect(master)
      o.start(t)
      o.stop(t + dur + 0.05)
    })
  },
  whoosh: () => {
    const t = ctx.currentTime
    const src = ctx.createBufferSource()
    src.buffer = noiseBuf
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 1.2
    bp.frequency.setValueAtTime(300, t)
    bp.frequency.exponentialRampToValueAtTime(2600, t + 0.55)
    const g = ctx.createGain()
    env(g, t, 0.07, 0.25, 0.5)
    src.connect(bp).connect(g).connect(master)
    src.start(t)
    src.stop(t + 0.85)
  },
  // web-shooter: a tight noise burst sweeping down, with a little pitched "zip"
  thwip: () => {
    const t = ctx.currentTime
    const src = ctx.createBufferSource()
    src.buffer = noiseBuf
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 5
    bp.frequency.setValueAtTime(4800, t)
    bp.frequency.exponentialRampToValueAtTime(700, t + 0.13)
    const g = ctx.createGain()
    env(g, t, 0.16, 0.003, 0.15)
    src.connect(bp).connect(g).connect(master)
    src.start(t, Math.random() * 1.5)
    src.stop(t + 0.22)
    tone('sine', 2100, 520, 0.025, 0.09)
  },
}

function startAmbient() {
  if (ambientOn || !ambientKind) return
  ambientOn = true
  const t = ctx.currentTime
  const bus = ctx.createGain()
  bus.gain.setValueAtTime(0, t)
  bus.gain.linearRampToValueAtTime(ambientKind === 'drone' ? 0.055 : 0.03, t + 4)
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 520
  lp.Q.value = 0.6
  const lfo = ctx.createOscillator()
  const lfoGain = ctx.createGain()
  lfo.frequency.value = 0.06
  lfoGain.gain.value = 220
  lfo.connect(lfoGain).connect(lp.frequency)
  lfo.start()
  const notes = ambientKind === 'drone' ? [55, 82.4, 110.2] : [130.8, 196, 261.6]
  notes.forEach((f, i) => {
    const o = ctx.createOscillator()
    o.type = i === 2 ? 'triangle' : 'sine'
    o.frequency.value = f
    o.detune.value = (i - 1) * 5
    const g = ctx.createGain()
    g.gain.value = i === 2 ? 0.25 : 0.6
    o.connect(g).connect(lp)
    o.start()
  })
  const air = ctx.createBufferSource()
  air.buffer = noiseBuf
  air.loop = true
  const hp = ctx.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = 3200
  const ag = ctx.createGain()
  ag.gain.value = 0.08
  air.connect(hp).connect(ag).connect(bus)
  air.start()
  lp.connect(bus).connect(master)
}

function set(next) {
  on = next
  try {
    localStorage.setItem('sound', next ? '1' : '0')
  } catch {
    /* storage unavailable */
  }
  if (next) {
    boot()
    if (!ctx) return
    ctx.resume()
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.3)
    startAmbient()
  } else if (ctx) {
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.2)
  }
  subs.forEach((f) => f(on))
}

export const sound = {
  get on() {
    return on
  },
  toggle: () => set(!on),
  subscribe(fn) {
    subs.add(fn)
    return () => subs.delete(fn)
  },
  play(kind) {
    if (on && ctx && voices[kind]) voices[kind]()
  },
}

/** Wire UI sounds once. `ambient`: 'drone' | 'room' | null */
export function initSound({ ambient = null } = {}) {
  ambientKind = ambient
  let remembered = false
  try {
    remembered = localStorage.getItem('sound') === '1'
  } catch {
    /* ignore */
  }
  // browsers require a gesture before audio can start
  if (remembered) window.addEventListener('pointerdown', () => !on && set(true), { once: true })

  let last = null
  let lastT = 0
  const over = (e) => {
    const el = e.target.closest?.('a, button')
    if (!el || el === last) return
    last = el
    const now = performance.now()
    if (now - lastT > 70) sound.play('hover')
    lastT = now
  }
  const out = (e) => {
    if (!e.relatedTarget || !last?.contains(e.relatedTarget)) last = null
  }
  const click = (e) => e.target.closest?.('a, button') && sound.play('click')
  document.addEventListener('pointerover', over)
  document.addEventListener('pointerout', out)
  document.addEventListener('click', click)
  return () => {
    document.removeEventListener('pointerover', over)
    document.removeEventListener('pointerout', out)
    document.removeEventListener('click', click)
  }
}
