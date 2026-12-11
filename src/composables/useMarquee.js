import { gsap } from '@/lib/gsap'
import { prefersReducedMotion } from '@/lib/env'

const SPEED = 90 // px per second, as on the reference

/** Clone the first <p> until the track is wider than the viewport plus one copy. */
function fill(track, p, gap) {
  const w = p.getBoundingClientRect().width
  if (!w) return
  let total = track.getBoundingClientRect().width
  while (total - (w + gap) < window.innerWidth) {
    track.appendChild(p.cloneNode(true))
    total += w + gap
  }
}

/** Returns a paused, infinite GSAP tween that scrolls the track left by one copy. */
export function createMarquee(track) {
  const p = track.querySelector('p')
  if (!p) return null
  const gap = parseFloat(getComputedStyle(track).columnGap) || 0
  fill(track, p, gap)
  const w = p.getBoundingClientRect().width + gap
  if (!w) return null
  if (prefersReducedMotion()) return gsap.fromTo(track, { x: 0 }, { x: 0, duration: 1, paused: true })
  return gsap.fromTo(track, { x: 0 }, { x: -w, duration: w / SPEED, ease: 'none', repeat: -1, paused: true })
}
