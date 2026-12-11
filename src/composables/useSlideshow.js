import { gsap } from '@/lib/gsap'
import { prefersReducedMotion } from '@/lib/env'
import { createMarquee } from './useMarquee'

const TITLE_DUR = 0.8
const TITLE_EASE = 'power3.inOut'
const IMAGE_AT = 0.4
const WHEEL_MIN = 30
const SWIPE_MIN = 30
const THROTTLE = 700
const FADE_IN = 0.5

const has = (x) => (Array.isArray(x) ? x.length > 0 : !!x)
const setIf = (x, vars) => has(x) && gsap.set(x, vars)
const playVideo = (v) => {
  if (!v) return
  v.currentTime = 0
  v.play().catch(() => {})
}
const stopVideo = (v) => {
  if (!v) return
  v.pause()
  v.currentTime = 0
}

/** Collects the animated parts of one slide (the "main" block and its marquee background). */
export function slideItem(main, background) {
  return {
    main,
    background: background || null,
    track: background ? background.firstElementChild : null,
    titleInner: main.querySelector('.title span'),
    image: main.querySelector('.image'),
    video: main.querySelector('.image video'),
    fades: [...main.querySelectorAll('.title-sub, .text, .tags, .links')],
    backgroundInners: background ? [...background.querySelectorAll('p span')] : [],
    loop: null,
  }
}

export function hideItem(it) {
  setIf(it.main, { autoAlpha: 0 })
  stopVideo(it.video)
  it.loop?.pause()
}
export function resetItem(it) {
  hideItem(it)
  setIf(it.titleInner, { yPercent: 100 })
  setIf(it.backgroundInners, { yPercent: 100 })
}
/** (Re)build the marquee loop for a slide; `active` decides whether its text is already revealed. */
export function initMarquee(it, active) {
  if (it.loop) {
    it.loop.kill()
    it.loop = null
  }
  if (!it.track) return
  const known = new Set(it.backgroundInners)
  gsap.set(it.track, { x: 0 })
  it.loop = createMarquee(it.track)
  it.backgroundInners = [...it.background.querySelectorAll('p span')]
  setIf(
    it.backgroundInners.filter((s) => !known.has(s)),
    { yPercent: active ? 0 : 100 },
  )
  if (it.loop && active) it.loop.play()
}
export function leaveTl(it) {
  const r = prefersReducedMotion()
  const tl = gsap.timeline()
  if (has(it.titleInner)) tl.to(it.titleInner, { yPercent: -100, duration: r ? 0.01 : TITLE_DUR, ease: TITLE_EASE }, 0)
  if (has(it.backgroundInners)) tl.to(it.backgroundInners, { yPercent: -100, duration: r ? 0.01 : TITLE_DUR, ease: TITLE_EASE }, 0)
  if (has(it.image)) tl.to(it.image, { autoAlpha: 0, scale: r ? 1 : 0.85, duration: r ? 0.01 : 0.35, ease: 'power2.in' }, 0)
  if (has(it.fades)) tl.to(it.fades, { autoAlpha: 0, y: r ? 0 : -10, duration: r ? 0.01 : 0.35, ease: 'power2.in' }, 0)
  tl.add(() => hideItem(it))
  return tl
}
export function enterTl(it) {
  const r = prefersReducedMotion()
  const tl = gsap.timeline()
  tl.set(it.main, { autoAlpha: 1 }, 0)
  if (has(it.titleInner)) tl.fromTo(it.titleInner, { yPercent: 100 }, { yPercent: 0, duration: r ? 0.01 : TITLE_DUR, ease: TITLE_EASE }, 0)
  if (has(it.backgroundInners)) tl.fromTo(it.backgroundInners, { yPercent: 100 }, { yPercent: 0, duration: r ? 0.01 : TITLE_DUR, ease: TITLE_EASE }, 0)
  if (has(it.image)) {
    tl.fromTo(it.image, { autoAlpha: 0 }, { autoAlpha: 1, duration: r ? 0.01 : 0.25, ease: 'none' }, r ? 0 : IMAGE_AT)
    tl.fromTo(it.image, { scale: r ? 1 : 0.4 }, { scale: 1, duration: r ? 0.01 : 1.1, ease: r ? 'none' : 'elastic.out(1, 0.6)' }, r ? 0 : IMAGE_AT)
    tl.add(() => playVideo(it.video), r ? 0 : IMAGE_AT)
  }
  if (has(it.fades)) tl.fromTo(it.fades, { autoAlpha: 0, y: r ? 0 : 12 }, { autoAlpha: 1, y: 0, duration: r ? 0.01 : 0.7, ease: 'power2.out', stagger: r ? 0 : 0.08 }, r ? 0 : IMAGE_AT + 0.12)
  tl.add(() => it.loop?.play(), 0)
  return tl
}

/**
 * The full-viewport, wheel- and swipe-driven slideshow of the work page.
 * `slides` is an array of { id, main, background }, `nav` of { id, button }.
 */
export function createSlideshow({ root, slides, nav = [], stalker = null, initial = 0, onChange = () => {} }) {
  const items = slides.map((s) => slideItem(s.main, s.background))
  const ids = slides.map((s) => s.id)
  let current = Math.max(initial, 0)
  let tl = null
  let dead = false
  let lastAt = 0
  let resizeTimer = null
  let lastWidth = window.innerWidth
  let touchX = 0
  let touchY = 0

  const settle = () => performance.now() - lastAt >= THROTTLE
  const syncNav = () => {
    nav.forEach((n) => {
      const on = ids[current] === n.id
      n.button.classList.toggle('is-current', on)
      n.button.setAttribute('aria-current', on ? 'true' : 'false')
    })
  }
  const hideOthers = (a, b) => {
    items.forEach((it, i) => {
      if (i === a || i === b) return
      hideItem(it)
      setIf(it.backgroundInners, { yPercent: 100 })
    })
  }
  const show = (i) => {
    if (i < 0 || i >= items.length || i === current) return false
    tl?.kill()
    hideOthers(current, i)
    stalker?.hide()
    tl = gsap.timeline()
    tl.add(leaveTl(items[current]), 0)
    tl.add(enterTl(items[i]), 0)
    current = i
    requestAnimationFrame(syncNav)
    onChange(ids[current], current)
    return true
  }
  const go = (i) => {
    if (settle() && show(i)) lastAt = performance.now()
  }
  const step = (d) => go(current + d)

  const onWheel = (e) => {
    e.preventDefault()
    if (Math.abs(e.deltaY) < WHEEL_MIN) return
    step(e.deltaY > 0 ? 1 : -1)
  }
  const onTouchStart = (e) => {
    touchX = e.touches[0].clientX
    touchY = e.touches[0].clientY
  }
  const onTouchMove = (e) => {
    e.preventDefault()
    const { clientX, clientY } = e.touches[0]
    const dy = touchY - clientY
    if (Math.abs(dy) < Math.abs(touchX - clientX) || Math.abs(dy) < SWIPE_MIN || !settle()) return
    touchX = clientX
    touchY = clientY
    step(dy > 0 ? 1 : -1)
  }
  const onKey = (e) => {
    if (e.target.closest('input, textarea')) return
    if (e.key === 'ArrowDown' || e.key === 'PageDown') step(1)
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') step(-1)
    else return
    e.preventDefault()
  }
  const onResize = () => {
    if (window.innerWidth === lastWidth) return
    lastWidth = window.innerWidth
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => items.forEach((it, i) => initMarquee(it, i === current)), 200)
  }
  const navHandlers = nav.map((n) => {
    const h = () => go(ids.indexOf(n.id))
    n.button.addEventListener('click', h)
    return h
  })

  root.addEventListener('wheel', onWheel, { passive: false })
  root.addEventListener('touchstart', onTouchStart, { passive: true })
  root.addEventListener('touchmove', onTouchMove, { passive: false })
  window.addEventListener('resize', onResize)
  window.addEventListener('keydown', onKey)
  syncNav()
  items.forEach((it) => {
    if (it.video) {
      it.video.muted = true
      it.video.defaultMuted = true
      it.video.playsInline = true
      it.video.loop = false
    }
    resetItem(it)
  })

  function start() {
    if (dead) return
    items.forEach((it, i) => initMarquee(it, i === current))
    gsap.to(root, { autoAlpha: 1, duration: prefersReducedMotion() ? 0.01 : FADE_IN, ease: 'power2.out' })
    tl = enterTl(items[current])
    onChange(ids[current], current)
  }

  return {
    start,
    go: (id) => go(typeof id === 'number' ? id : ids.indexOf(id)),
    current: () => ids[current],
    destroy() {
      dead = true
      clearTimeout(resizeTimer)
      tl?.kill()
      items.forEach((it) => {
        it.loop?.kill()
        stopVideo(it.video)
      })
      root.removeEventListener('wheel', onWheel)
      root.removeEventListener('touchstart', onTouchStart)
      root.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('keydown', onKey)
      nav.forEach((n, i) => n.button.removeEventListener('click', navHandlers[i]))
    },
  }
}
