import { paint } from './art-core'

// Paints off the main thread so scrolling never stutters while artwork generates.
self.onmessage = async ({ data: { id, spec } }) => {
  try {
    const canvas = new OffscreenCanvas(spec.w || 1200, spec.h || 1500)
    paint(canvas, spec)
    const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.86 })
    self.postMessage({ id, blob })
  } catch (err) {
    self.postMessage({ id, error: String(err) })
  }
}
