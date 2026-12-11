const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

const ROWS = 168
const SOLVER_PASSES = 260
const OVER_RELAX = 1.86
// All depths and lengths below are fractions of the figure's height.
const DEPTH_SCALE = 0.8 // flattens the inflated shape into a relief
const EDGE_SOFT = 0.06 // within about this distance of the outline the relief rises gently, not as a wall
const BODY_CAP = 0.058 // the torso and legs level off here
const HEAD_BOOST = 0.5 // the head stands out further than the body
const HEAD_FORWARD = 0.015 // and sits in front of the chest
const NECK_BLEND = 0.012 // half-height of the band where head weights fade into the body

/** The neck is the narrowest row of the silhouette between the face and the shoulders. */
function findNeck(cutout) {
  const { bounds } = cutout
  const height = bounds.bottom - bounds.top
  let best = null
  for (let v = bounds.top + 0.18 * height; v < bounds.top + 0.45 * height; v += height / 400) {
    let first = -1
    let last = -1
    for (let i = 0; i <= 200; i++) {
      if (!cutout.isSolid(i / 200, v)) continue
      if (first < 0) first = i
      last = i
    }
    if (first < 0) continue
    const width = last - first
    if (!best || width < best.width) best = { width, x: (first + last) / 400, y: v }
  }
  return best ? { x: best.x, y: best.y } : { x: 0.5, y: bounds.top + 0.3 * height }
}

/**
 * Turns the flat cut-out into a relief: a grid mesh laid over the image whose
 * depth is inflated from the silhouette, so that wide parts (the head, the
 * torso) stand out further than narrow ones (an arm, a leg) and the picture
 * shows real parallax when it turns.
 *
 * The depth solves Poisson's equation, laplacian(u) = -1 inside the silhouette
 * and u = 0 outside. sqrt(2u) would be a half cylinder across a limb and a
 * flattened dome across a round part; u / sqrt(u + c) keeps that shape in the
 * middle but leaves the outline at a gentle slope. The outline itself (one grid
 * cell in) stays flat, so the picture's own edge is never stretched.
 *
 * Model units: the figure is 1 tall, its soles are at y = 0, its middle is at
 * x = 0 and the relief rises towards +z.
 * Each vertex also carries three rig weights: x for the head (turns around
 * the neck), y for the chest (swells when breathing), z for everything that
 * rides up with a breath.
 */
export function buildRelief(cutout, { neck, depth = 1 } = {}) {
  const { bounds, aspect } = cutout
  const rows = ROWS
  const cols = Math.max(8, Math.round(rows * aspect))
  const stride = cols + 1
  const count = stride * (rows + 1)

  const figure = bounds.bottom - bounds.top
  const imageHeight = 1 / figure
  const imageWidth = imageHeight * aspect
  const middle = (bounds.left + bounds.right) / 2
  const cell = (imageWidth / cols + imageHeight / rows) / 2

  const inside = new Uint8Array(count)
  const covered = new Uint8Array(count)
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const k = j * stride + i
      const u = i / cols
      const v = j / rows
      inside[k] = cutout.isSolid(u, v) ? 1 : 0
      // does any of the image around this node show at all? (keeps wisps of hair that fall between nodes)
      let seen = 0
      for (let dy = -1; dy <= 1 && !seen; dy++) {
        for (let dx = -1; dx <= 1 && !seen; dx++) {
          if (cutout.alphaAt(u + (dx * 0.5) / cols, v + (dy * 0.5) / rows) > 2) seen = 1
        }
      }
      covered[k] = seen
    }
  }

  // Inflate only nodes whose neighbours are all inside the silhouette.
  const core = new Uint8Array(count)
  for (let j = 1; j < rows; j++) {
    for (let i = 1; i < cols; i++) {
      const k = j * stride + i
      let all = inside[k]
      for (let dy = -1; dy <= 1 && all; dy++) for (let dx = -1; dx <= 1 && all; dx++) all = inside[k + dy * stride + dx]
      core[k] = all
    }
  }

  // Poisson solve by successive over-relaxation, on the grid, in cell units.
  const u = new Float32Array(count)
  for (let pass = 0; pass < SOLVER_PASSES; pass++) {
    for (let j = 1; j < rows; j++) {
      for (let i = 1; i < cols; i++) {
        const k = j * stride + i
        if (!core[k]) continue
        const target = (u[k - 1] + u[k + 1] + u[k - stride] + u[k + stride] + 1) / 4
        u[k] += OVER_RELAX * (target - u[k])
      }
    }
  }

  const soft = (EDGE_SOFT / cell) ** 2
  const neckAt = neck || findNeck(cutout)
  const chestAt = neckAt.y + 0.15 * figure
  const positions = new Float32Array(count * 3)
  const uvs = new Float32Array(count * 2)
  const rig = new Float32Array(count * 3)
  for (let j = 0; j <= rows; j++) {
    const v = j / rows
    const head = 1 - smoothstep(neckAt.y - NECK_BLEND, neckAt.y + NECK_BLEND, v)
    const chest = smoothstep(neckAt.y, chestAt, v) * (1 - smoothstep(chestAt, chestAt + 0.17 * figure, v))
    const rise = 1 - smoothstep(chestAt, chestAt + 0.2 * figure, v)
    for (let i = 0; i <= cols; i++) {
      const k = j * stride + i
      const uk = Math.max(0, u[k])
      const raw = ((Math.SQRT2 * uk) / Math.sqrt(uk + soft)) * cell * DEPTH_SCALE
      const body = BODY_CAP * Math.tanh(raw / BODY_CAP)
      const z = (body * (1 + HEAD_BOOST * head) + HEAD_FORWARD * head * (uk / (uk + soft))) * depth
      positions[k * 3] = (i / cols - middle) * imageWidth
      positions[k * 3 + 1] = (bounds.bottom - v) * imageHeight
      positions[k * 3 + 2] = z
      uvs[k * 2] = i / cols
      uvs[k * 2 + 1] = 1 - v
      rig[k * 3] = head
      rig[k * 3 + 1] = chest
      rig[k * 3 + 2] = rise
    }
  }

  // Two triangles per cell, skipping cells where nothing of the image shows.
  const indices = []
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * stride + i
      const b = a + 1
      const c = a + stride
      const d = c + 1
      if (!(covered[a] || covered[b] || covered[c] || covered[d])) continue
      indices.push(a, c, b, b, c, d)
    }
  }

  const toModel = (p) => [(p.x - middle) * imageWidth, (bounds.bottom - p.y) * imageHeight]
  return {
    positions,
    uvs,
    rig,
    indices: count > 65535 ? new Uint32Array(indices) : new Uint16Array(indices),
    neck: toModel(neckAt),
    chest: toModel({ x: neckAt.x, y: chestAt }),
    width: (bounds.right - bounds.left) * imageWidth,
  }
}
