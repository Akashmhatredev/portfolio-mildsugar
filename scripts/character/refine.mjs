// Turns a picture of the character on a flat, light background into the transparent cut-out the
// site uses (public/character/*.webp). See CHARACTER.md, "Option C".
//
//   swiftc -O matte.swift -o matte && ./matte akash-source.jpg mask.png     (macOS 14+, subject mask)
//   npm i --no-save sharp
//   node refine.mjs akash-source.jpg mask.png ../../public/character/akash.webp [hair-bottom fraction]
//
// 1. Estimate the background colour from the image border.
// 2. Keep the mask's shape, but re-estimate alpha from colour in a thin band around its edge and in
//    "gaps" (background seen through the hair), using the known-background matting equation.
// 3. Remove the background colour from semi-transparent pixels so no light fringe is left, and copy
//    the subject's colour outwards under the transparent pixels so texture filtering stays clean.
// 4. Crop to the subject with a margin and write a WebP that keeps colour under transparent pixels.
// It prints the crop, so landmarks measured on the source can be converted to fractions of the output.
import sharp from 'sharp'
const [src, maskPath, out, hairBottom = '0.168'] = process.argv.slice(2)
if (!out) throw new Error('usage: node refine.mjs <source image> <mask png> <out webp> [hair-bottom fraction]')
const HAIR_BOTTOM = Number(hairBottom) // fraction of the image height above which pale streaks in dark areas are treated as gaps in the hair
const { data: rgb, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const { data: m } = await sharp(maskPath).greyscale().raw().toBuffer({ resolveWithObject: true })
const w = info.width, h = info.height, n = w * h

// background colour: median of a border frame
const border = [[], [], []]
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  if (x > 12 && x < w - 12 && y > 12 && y < h - 12) continue
  for (let c = 0; c < 3; c++) border[c].push(rgb[(y * w + x) * 3 + c])
}
const B = border.map((a) => a.sort((p, q) => p - q)[a.length >> 1])
console.log('background', B)

// chamfer distance (in px) to the nearest pixel where `test` is true
function distanceTo(test) {
  const d = new Float32Array(n).fill(1e6)
  for (let i = 0; i < n; i++) if (test(i)) d[i] = 0
  const A = 1, D = Math.SQRT2
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; let v = d[i]
    if (x > 0) v = Math.min(v, d[i - 1] + A)
    if (y > 0) { v = Math.min(v, d[i - w] + A); if (x > 0) v = Math.min(v, d[i - w - 1] + D); if (x < w - 1) v = Math.min(v, d[i - w + 1] + D) }
    d[i] = v
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; let v = d[i]
    if (x < w - 1) v = Math.min(v, d[i + 1] + A)
    if (y < h - 1) { v = Math.min(v, d[i + w] + A); if (x < w - 1) v = Math.min(v, d[i + w + 1] + D); if (x > 0) v = Math.min(v, d[i + w - 1] + D) }
    d[i] = v
  }
  return d
}
// separable box blur, three passes ~ gaussian
function blur(a, r) {
  const t = new Float32Array(n)
  const pass = (srcA, dstA, horizontal) => {
    const len = horizontal ? w : h, lines = horizontal ? h : w
    for (let l = 0; l < lines; l++) {
      let sum = 0
      const at = (k) => (horizontal ? l * w + k : k * w + l)
      for (let k = -r; k <= r; k++) sum += srcA[at(Math.min(len - 1, Math.max(0, k)))]
      for (let k = 0; k < len; k++) {
        dstA[at(k)] = sum / (2 * r + 1)
        sum += srcA[at(Math.min(len - 1, k + r + 1))] - srcA[at(Math.max(0, k - r))]
      }
    }
  }
  let cur = Float32Array.from(a)
  for (let p = 0; p < 3; p++) { pass(cur, t, true); pass(t, cur, false) }
  return cur
}
const clamp01 = (v) => Math.min(1, Math.max(0, v))
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t) }

const inside = (i) => m[i] >= 128
const dIn = distanceTo((i) => !inside(i))    // for inside pixels: distance to the outside
const dOut = distanceTo((i) => inside(i))    // for outside pixels: distance to the subject
// distance of each pixel's colour from the background (largest channel difference)
const dist = new Float32Array(n)
for (let i = 0; i < n; i++) dist[i] = Math.max(Math.abs(rgb[i * 3] - B[0]), Math.abs(rgb[i * 3 + 1] - B[1]), Math.abs(rgb[i * 3 + 2] - B[2]))

const chromaOf = (r, g, b) => Math.max(r, g, b) - Math.min(r, g, b)
// gaps: neutral, background-bright pixels inside the mask but near its edge (background seen between
// curls of hair, or between an arm and the body)
const GAP_REACH = 44
// darkness of the neighbourhood (blurred darkest channel): low inside the hair
const minCh = new Float32Array(n)
for (let i = 0; i < n; i++) minCh[i] = Math.min(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2])
const around = blur(minCh, 7)
const gapCore = (i) => {
  if (!inside(i) || dIn[i] > GAP_REACH) return false
  const c = chromaOf(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2])
  // background-coloured, and either hugging the edge or in a dark neighbourhood (so a bright
  // reflection on the glasses or a shirt button is never mistaken for a hole)
  if (dist[i] <= 24 && c <= 12 && (dIn[i] <= 12 || around[i] < 135)) return true
  // a pale streak in a dark neighbourhood: light coming through thin strands of hair
  // (only above HAIR_BOTTOM, so a highlight on the glasses is never taken for a hole)
  return i < HAIR_BOTTOM * h * w && minCh[i] >= 172 && c <= 48 && around[i] < 130
}
const dGap = distanceTo(gapCore)

// local foreground colour, averaged from pixels that are certainly the subject
const core = new Float32Array(n)
for (let i = 0; i < n; i++) core[i] = inside(i) && dIn[i] >= 5 && dist[i] >= 22 && dGap[i] > 5 ? 1 : 0
const F = [0, 1, 2].map((c) => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = rgb[i * 3 + c] * core[i]; return a })
const nearW = blur(core, 5), farW = blur(core, 18)
const nearF = F.map((a) => blur(a, 5)), farF = F.map((a) => blur(a, 18))
const fg = (i, c) => (nearW[i] > 0.04 ? nearF[c][i] / nearW[i] : farW[i] > 1e-4 ? farF[c][i] / farW[i] : rgb[i * 3 + c])


const alpha = new Float32Array(n)
for (let i = 0; i < n; i++) {
  // matting equation with a known background: alpha = (C-B).(F-B) / |F-B|^2
  let num = 0, den = 0
  for (let c = 0; c < 3; c++) { const f = fg(i, c) - B[c]; num += (rgb[i * 3 + c] - B[c]) * f; den += f * f }
  let matte = den > 1 ? clamp01(num / den) : 0
  const f0 = fg(i, 0), f1 = fg(i, 1), f2 = fg(i, 2)
  const fDist = Math.max(Math.abs(f0 - B[0]), Math.abs(f1 - B[1]), Math.abs(f2 - B[2]))
  const fChroma = chromaOf(f0, f1, f2)
  // The background is neutral, so a mixed pixel keeps alpha x the subject's chroma. A neutral pixel
  // next to a coloured subject is the floor shadow, not the subject.
  if (fChroma > 25) matte = Math.min(matte, clamp01((chromaOf(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]) / fChroma) * 1.25))
  // lean opaque where the subject is light (a highlight on cream must not turn see-through);
  // trust the equation where the subject is dark (hair), since it is well conditioned there
  const lean = 1.35 - 0.35 * smooth(60, 160, fDist)
  let a
  if (inside(i)) {
    const edge = 1 - smooth(1.5, 4.5, dIn[i])            // 1 at the mask edge, 0 a few px in
    const gap = 1 - smooth(2, 6, dGap[i])                // 1 in and right next to a gap
    a = 1 - Math.max(edge * (1 - clamp01(matte * lean)), gap * (1 - matte))
  } else {
    a = clamp01(matte * lean) * (1 - smooth(2.5, 6, dOut[i]))
    if (dist[i] <= 9) a = 0
  }
  alpha[i] = a
}
// light smoothing of alpha only (sub-pixel), keeps edges from looking stair-stepped
const aS = blur(alpha, 1)
const outBuf = Buffer.alloc(n * 4)
let minX = w, minY = h, maxX = 0, maxY = 0
for (let i = 0; i < n; i++) {
  const a = clamp01(alpha[i] * 0.6 + aS[i] * 0.4)
  for (let c = 0; c < 3; c++) {
    let v = rgb[i * 3 + c]
    if (a < 0.999) {
      // un-mix the background; fall back to the local foreground colour when alpha is tiny
      const un = a > 0.02 ? (v - (1 - a) * B[c]) / a : fg(i, c)
      const k = smooth(0.05, 0.35, a)
      v = clamp01((un * k + fg(i, c) * (1 - k)) / 255) * 255
    }
    outBuf[i * 4 + c] = Math.round(v)
  }
  outBuf[i * 4 + 3] = Math.round(a * 255)
  if (a > 0.02) { const x = i % w, y = (i / w) | 0; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y }
}
console.log('subject bbox', { minX, minY, maxX, maxY, width: maxX - minX + 1, height: maxY - minY + 1 })
// Colour under fully transparent pixels: copy the nearest visible pixel's colour outwards, so texture
// filtering and mipmaps never pull in the old background.
{
  const near = new Int32Array(n).fill(-1)
  const dd = new Float32Array(n).fill(1e6)
  for (let i = 0; i < n; i++) if (outBuf[i * 4 + 3] >= 128) { near[i] = i; dd[i] = 0 }
  const relax = (i, j, cost) => { if (dd[j] + cost < dd[i]) { dd[i] = dd[j] + cost; near[i] = near[j] } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x
    if (x > 0) relax(i, i - 1, 1); if (y > 0) { relax(i, i - w, 1); if (x > 0) relax(i, i - w - 1, 1.414); if (x < w - 1) relax(i, i - w + 1, 1.414) } }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x
    if (x < w - 1) relax(i, i + 1, 1); if (y < h - 1) { relax(i, i + w, 1); if (x < w - 1) relax(i, i + w + 1, 1.414); if (x > 0) relax(i, i + w - 1, 1.414) } }
  for (let i = 0; i < n; i++) if (outBuf[i * 4 + 3] < 8 && near[i] >= 0) for (let c = 0; c < 3; c++) outBuf[i * 4 + c] = outBuf[near[i] * 4 + c]
}
const PAD = 24
const crop = { left: Math.max(0, minX - PAD), top: Math.max(0, minY - PAD) }
crop.width = Math.min(w, maxX + PAD + 1) - crop.left
crop.height = Math.min(h, maxY + PAD + 1) - crop.top
console.log('crop', crop)
await sharp(outBuf, { raw: { width: w, height: h, channels: 4 } })
  .extract(crop)
  .webp({ quality: 90, alphaQuality: 100, effort: 6, smartSubsample: true, exact: true })
  .toFile(out)
console.log('wrote', out, `${crop.width}x${crop.height}`)
