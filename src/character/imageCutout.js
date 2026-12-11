const ALPHA_MAP_WIDTH = 256
const SOLID = 128

/**
 * Loads a transparent cut-out of the character and reads what the image
 * pipeline needs from it: an alpha map (for hit testing and for the silhouette
 * the relief is built from) and the bounds of the figure inside the image.
 * Fractions are measured from the left and from the top of the image.
 */
export async function loadCutout(src) {
  const image = new Image()
  image.decoding = 'async'
  image.src = src
  await image.decode()

  const aspect = image.naturalWidth / image.naturalHeight
  const w = ALPHA_MAP_WIDTH
  const h = Math.max(1, Math.round(w / aspect))
  const scratch = document.createElement('canvas')
  scratch.width = w
  scratch.height = h
  const ctx = scratch.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, w, h)
  const rgba = ctx.getImageData(0, 0, w, h).data

  const alpha = new Uint8Array(w * h)
  let top = h
  let bottom = -1
  let left = w
  let right = -1
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = rgba[(y * w + x) * 4 + 3]
      alpha[y * w + x] = a
      if (a < SOLID) continue
      if (y < top) top = y
      if (y > bottom) bottom = y
      if (x < left) left = x
      if (x > right) right = x
    }
  }
  if (bottom < 0) throw new Error(`[character] ${src} has no opaque pixels; it needs a transparent background`)

  /** Alpha (0 to 255) at image fractions u and v, bilinear. Outside the image it is 0. */
  function alphaAt(u, v) {
    if (u < 0 || v < 0 || u > 1 || v > 1) return 0
    const fx = Math.min(w - 1, Math.max(0, u * w - 0.5))
    const fy = Math.min(h - 1, Math.max(0, v * h - 0.5))
    const x0 = Math.floor(fx)
    const y0 = Math.floor(fy)
    const x1 = Math.min(w - 1, x0 + 1)
    const y1 = Math.min(h - 1, y0 + 1)
    const tx = fx - x0
    const ty = fy - y0
    const a = alpha[y0 * w + x0] * (1 - tx) + alpha[y0 * w + x1] * tx
    const b = alpha[y1 * w + x0] * (1 - tx) + alpha[y1 * w + x1] * tx
    return a * (1 - ty) + b * ty
  }

  return {
    image,
    aspect,
    alphaAt,
    isSolid: (u, v) => alphaAt(u, v) >= SOLID,
    bounds: { top: top / h, bottom: (bottom + 1) / h, left: left / w, right: (right + 1) / w },
  }
}

/**
 * Where the whole image sits in the square canvas, in canvas fractions, so
 * that the figure's crown lands on `frame.top`, its soles on `frame.bottom`
 * and its middle on the canvas centre line.
 */
export function placeCutout(cutout, frame) {
  const { bounds, aspect } = cutout
  const h = (frame.bottom - frame.top) / (bounds.bottom - bounds.top)
  const w = h * aspect
  return { x: 0.5 - ((bounds.left + bounds.right) / 2) * w, y: frame.top - bounds.top * h, w, h }
}

/**
 * Static 2D fallback, used when WebGL is not available: the cut-out drawn
 * with the same framing. It does not animate; a click opens the panel at once.
 */
export function createFlatDriver({ canvas, cutout, config, night, onClickHalf }) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('[character] no 2D canvas context for the flat fallback')
  const place = placeCutout(cutout, config.frame)
  let clicked = false

  const draw = () => {
    const size = Math.round((canvas.clientWidth || 900) * Math.min(window.devicePixelRatio || 1, 2))
    canvas.width = size
    canvas.height = size
    ctx.clearRect(0, 0, size, size)
    ctx.filter = night && !clicked ? 'brightness(0.62) saturate(0.85)' : 'none'
    ctx.drawImage(cutout.image, place.x * size, place.y * size, place.w * size, place.h * size)
  }
  const ro = new ResizeObserver(draw)
  ro.observe(canvas)
  draw()

  return {
    ready: Promise.resolve(),
    hitTest(clientX, clientY) {
      const r = canvas.getBoundingClientRect()
      const u = ((clientX - r.left) / r.width - place.x) / place.w
      const v = ((clientY - r.top) / r.height - place.y) / place.h
      return cutout.isSolid(u, v)
    },
    click() {
      if (clicked) return
      clicked = true
      draw()
      onClickHalf?.()
    },
    destroy() {
      ro.disconnect()
    },
  }
}
