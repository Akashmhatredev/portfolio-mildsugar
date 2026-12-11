import { gsap } from '@/lib/gsap'
import { hasFinePointer, isMobile, prefersReducedMotion } from '@/lib/env'

const FOLLOW = 0.4

/**
 * A big orange circle that follows the pointer while it is over one of the
 * trigger elements. Mirrors the reference behaviour: fine pointers only, a
 * 0.4 s power3 follow, scale 0.6 -> 1 on show.
 */
export function createStalker(el, triggers = []) {
  if (!el || !hasFinePointer() || isMobile()) return null
  const reduced = prefersReducedMotion()
  gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0.6 })
  const toX = gsap.quickTo(el, 'x', { duration: reduced ? 0 : FOLLOW, ease: 'power3.out' })
  const toY = gsap.quickTo(el, 'y', { duration: reduced ? 0 : FOLLOW, ease: 'power3.out' })
  let visible = false

  const move = (e) => {
    toX(e.clientX)
    toY(e.clientY)
  }
  const hide = () => {
    if (!visible) return
    visible = false
    window.removeEventListener('mousemove', move)
    gsap.to(el, { autoAlpha: 0, scale: 0.6, duration: 0.2, ease: 'power2.in', overwrite: 'auto' })
  }
  const show = (e) => {
    if (visible) return
    visible = true
    toX(e.clientX, e.clientX)
    toY(e.clientY, e.clientY)
    window.addEventListener('mousemove', move)
    gsap.to(el, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
  }
  triggers.forEach((t) => {
    t.addEventListener('mouseenter', show)
    t.addEventListener('mouseleave', hide)
  })
  return {
    show,
    hide,
    destroy() {
      hide()
      gsap.killTweensOf(el)
      window.removeEventListener('mousemove', move)
      triggers.forEach((t) => {
        t.removeEventListener('mouseenter', show)
        t.removeEventListener('mouseleave', hide)
      })
    },
  }
}
