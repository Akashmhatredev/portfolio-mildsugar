/** Small environment helpers shared by the pages. */

export const isMobile = () => window.matchMedia('(max-width: 767px)').matches
export const hasFinePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const NIGHT_START = 21
const NIGHT_END = 4

/** Night mode between 21:00 and 04:00 local time, or forced with ?mode=night / ?mode=afternoon. */
export function isNight() {
  const mode = new URLSearchParams(location.search).get('mode')
  if (mode === 'night') return true
  if (mode === 'afternoon') return false
  const h = new Date().getHours()
  return h >= NIGHT_START || h < NIGHT_END
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms))

export const windowLoaded = () =>
  document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => window.addEventListener('load', r, { once: true }))

export const fontsReady = () =>
  document.fonts ? Promise.race([document.fonts.ready, wait(1000)]) : Promise.resolve()

/** Safari (and iOS browsers) decode alpha video from HEVC .mov; everything else uses VP9 .webm. */
export function alphaVideoExtension() {
  const ua = navigator.userAgent
  const apple = /Mac|iPhone|iPad|iPod/.test(ua) && !/Chrome|Chromium|Firefox|Android/.test(ua)
  return apple ? 'mov' : 'webm'
}
