import { gsap } from '@/lib/gsap'
import { prefersReducedMotion } from '@/lib/env'

const OPEN_DUR = 0.9
const OPEN_EASE = 'elastic.out(1, 0.62)'
const CLOSE_DUR = 0.45
const CLOSE_EASE = 'power3.inOut'
const ITEMS_AT = 0.22
const ITEMS_DUR = 0.5
const ITEMS_STAGGER = 0.05
const ITEMS_OUT = 0.2

const cssNum = (el, prop) => parseFloat(getComputedStyle(el).getPropertyValue(prop))

/**
 * The round orange menu button that elastically grows into a panel.
 * `button` holds three `.dot` spans, `panel` holds the nav with `.li` items.
 */
export function createMenu({ button, panel, nav }) {
  const items = [...panel.querySelectorAll('.menu__li, .menu__li-title')]
  const dots = [...button.querySelectorAll('.dot')]
  const reduced = prefersReducedMotion()
  let open = false
  let tl = null
  const timeline = () => {
    tl?.kill()
    tl = gsap.timeline()
    return tl
  }
  const size = () => {
    const closed = cssNum(panel, '--menu-closed-size')
    // Grow to fit the nav (the reference uses fixed CSS values; our list is longer).
    const rect = nav.getBoundingClientRect()
    const width = Math.max(cssNum(panel, '--menu-width'), Math.ceil(rect.width) + 80)
    const height = Math.max(cssNum(panel, '--menu-height'), Math.ceil(nav.scrollHeight) + 80)
    return { closed, width, height }
  }
  const dotVars = () => ({
    size: cssNum(button, '--dot-size'),
    offset: cssNum(button, '--dot-offset'),
    crossWidth: cssNum(button, '--dot-cross-width'),
    crossHeight: cssNum(button, '--dot-cross-height'),
  })

  function show() {
    if (open) return
    open = true
    const s = size()
    button.setAttribute('aria-expanded', 'true')
    button.setAttribute('aria-label', 'Close menu')
    panel.removeAttribute('inert')
    gsap.set(panel, { pointerEvents: 'auto' })
    const t = timeline()
    const d = reduced ? 0.01 : OPEN_DUR
    t.to(panel, { width: s.width, height: s.height, duration: d, ease: reduced ? 'none' : OPEN_EASE }, 0)
    if (dots.length === 3) {
      const v = dotVars()
      t.to(dots[0], { y: v.offset, rotate: 45, width: v.crossWidth, height: v.crossHeight, duration: d, ease: reduced ? 'none' : OPEN_EASE }, 0)
      t.to(dots[2], { y: -v.offset, rotate: -45, width: v.crossWidth, height: v.crossHeight, duration: d, ease: reduced ? 'none' : OPEN_EASE }, 0)
      t.to(dots[1], { autoAlpha: 0, scale: 0, duration: 0.2, ease: 'power2.in' }, 0)
    }
    t.fromTo(items, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: reduced ? 0.01 : ITEMS_DUR, ease: 'power2.out', stagger: reduced ? 0 : ITEMS_STAGGER }, reduced ? 0 : ITEMS_AT)
  }

  function hide() {
    if (!open) return
    open = false
    const s = size()
    button.setAttribute('aria-expanded', 'false')
    button.setAttribute('aria-label', 'Open menu')
    if (panel.contains(document.activeElement)) button.focus()
    panel.setAttribute('inert', '')
    gsap.set(panel, { pointerEvents: 'none' })
    const t = timeline()
    const d = reduced ? 0.01 : CLOSE_DUR
    const at = reduced ? 0 : ITEMS_OUT
    t.to(items, { autoAlpha: 0, y: 8, duration: reduced ? 0.01 : ITEMS_OUT, ease: 'power2.in' }, 0)
    t.to(panel, { width: s.closed, height: s.closed, duration: d, ease: CLOSE_EASE }, at)
    if (dots.length === 3) {
      const v = dotVars()
      t.to([dots[0], dots[2]], { y: 0, rotate: 0, width: v.size, height: v.size, duration: d, ease: CLOSE_EASE }, at)
      t.to(dots[1], { autoAlpha: 1, scale: 1, duration: 0.25, ease: 'power2.out' }, at + 0.2)
    }
  }

  const toggle = () => (open ? hide() : show())
  const onDocClick = (e) => {
    if (open && !panel.contains(e.target) && !button.contains(e.target)) hide()
  }
  const onKey = (e) => {
    if (e.key === 'Escape') hide()
  }
  const onPanelClick = (e) => {
    if (e.target.closest('a')) hide()
  }
  const onResize = () => {
    if (!open) return
    const s = size()
    gsap.set(panel, { width: s.width, height: s.height })
  }
  button.addEventListener('click', toggle)
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
  panel.addEventListener('click', onPanelClick)
  window.addEventListener('resize', onResize)

  return {
    hide,
    isOpen: () => open,
    destroy() {
      tl?.kill()
      button.removeEventListener('click', toggle)
      document.removeEventListener('click', onDocClick)
      document.removeEventListener('keydown', onKey)
      panel.removeEventListener('click', onPanelClick)
      window.removeEventListener('resize', onResize)
    },
  }
}
