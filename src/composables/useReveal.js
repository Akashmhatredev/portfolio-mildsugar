import { gsap, ScrollTrigger } from '@/lib/gsap'
import { prefersReducedMotion } from '@/lib/env'

const START = 'top 95%'

/** Body-group titles slide up and images fade in as they scroll into view. Returns a cleanup. */
export function revealContents(root) {
  const titles = [...root.querySelectorAll('.body-group__title span')]
  const images = [...root.querySelectorAll('.p-single-contents img')]
  const r = prefersReducedMotion()
  if (images.length) gsap.set(images, { opacity: 0 })
  const tweens = [
    ...titles.map((t) => gsap.to(t, { y: '0%', duration: r ? 0.01 : 1, ease: 'power4.out', scrollTrigger: { trigger: t, start: START } })),
    ...images.map((i) => gsap.to(i, { opacity: 1, duration: r ? 0.01 : 1, ease: 'power4.out', scrollTrigger: { trigger: i, start: START } })),
  ]
  return () => tweens.forEach((t) => {
    t.scrollTrigger?.kill()
    t.kill()
  })
}

/** The page title: each word masked and slid up. */
export function revealHead(root) {
  const chars = [...root.querySelectorAll('.p-single-head__title .char__inner')]
  if (!chars.length) return () => {}
  const r = prefersReducedMotion()
  const a = gsap.to(chars, { opacity: 1, duration: 0.1 })
  const b = gsap.fromTo(chars, { yPercent: r ? 0 : 100 }, { yPercent: 0, duration: r ? 0.01 : 1, ease: 'power4.out' })
  return () => {
    a.kill()
    b.kill()
  }
}

export { ScrollTrigger }
