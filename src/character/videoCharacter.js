import { alphaVideoExtension } from '@/lib/env'

const READY = 2 // HAVE_CURRENT_DATA
const ALPHA_HIT = 10
const IDLE_EVERY = 17000
const HALF = 0.5
const PLAY_RETRY = 500

/**
 * Draws transparent video clips onto a 2D canvas, exactly like the reference:
 * `typing` loops, one of the `idle` clips plays every 17 s, `click` plays once
 * and holds its last frame, and the panel opens when the click clip passes 50 %.
 * At night a still image is drawn until the click, which plays `nightClick`.
 */
export function createVideoDriver({ canvas, config, night, onClickHalf }) {
  const ctx = canvas.getContext('2d')
  const ext = alphaVideoExtension()
  const isVideo = (m) => m && m.tagName === 'VIDEO'
  const video = (src, preload) => {
    const v = document.createElement('video')
    v.src = `${src}.${ext}`
    v.muted = true
    v.defaultMuted = true
    v.playsInline = true
    v.preload = preload
    v.load()
    return v
  }
  const upgrade = (v) => {
    if (v.preload !== 'auto') {
      v.preload = 'auto'
      v.load()
    }
  }
  const loaded = (m) => (isVideo(m) ? m.readyState >= READY : m.complete && m.naturalWidth > 0)
  const sizeOf = (m) => (isVideo(m) ? { w: m.videoWidth, h: m.videoHeight } : { w: m.naturalWidth, h: m.naturalHeight })

  const typing = night ? null : video(config.typing, 'auto')
  const idles = night ? [] : (config.idle || []).map((s) => video(s, 'metadata'))
  const all = typing ? [typing, ...idles] : []
  const sleep = night ? Object.assign(new Image(), { src: config.sleepImage }) : null
  const clickClip = video(night ? config.nightClick || config.click : config.click, 'metadata')

  let current = night ? sleep : all[0]
  let raf = 0
  let lastRetry = 0
  let idleAt = performance.now()
  let pendingClick = false
  let halfSent = false
  let resolveReady
  const ready = new Promise((r) => (resolveReady = r))

  const swap = (m) => {
    if (isVideo(current)) {
      current.pause()
      current.currentTime = 0
    }
    current = m
    if (isVideo(m)) {
      if (m.currentTime !== 0) m.currentTime = 0
      m.play().catch(() => {})
    }
  }
  const typingIfReady = () => (typing && typing.readyState >= READY ? typing : null)
  const next = () => {
    if (current !== typing) {
      idleAt = performance.now()
      return typingIfReady()
    }
    if (performance.now() - idleAt < IDLE_EVERY) return typingIfReady()
    const ok = idles.filter((v) => v.readyState >= READY)
    return ok.length ? ok[Math.floor(Math.random() * ok.length)] : typingIfReady()
  }
  const startClick = () => swap(clickClip)

  function frame(t) {
    if (loaded(current)) {
      const { w, h } = sizeOf(current)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        resolveReady()
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(current, 0, 0, canvas.width, canvas.height)
    }
    if (current.ended && current !== clickClip) swap(next() || current)
    if (pendingClick && clickClip.readyState >= READY) {
      pendingClick = false
      startClick()
    }
    if (current === clickClip && !halfSent) {
      const { currentTime, duration } = clickClip
      if (Number.isFinite(duration) && duration > 0 && currentTime / duration >= HALF) {
        halfSent = true
        onClickHalf?.()
      }
    }
    if (t - lastRetry >= PLAY_RETRY) {
      lastRetry = t
      if (isVideo(current) && current.paused && !current.ended) current.play().catch(() => {})
    }
    raf = requestAnimationFrame(frame)
  }

  const preloadRest = () => {
    all.slice(1).forEach(upgrade)
    upgrade(clickClip)
  }
  if (all.length) all[0].addEventListener('playing', preloadRest, { once: true })
  else preloadRest()
  if (isVideo(current)) current.play().catch(() => {})
  raf = requestAnimationFrame(frame)

  return {
    ready,
    hitTest(clientX, clientY) {
      if (!canvas.width) return false
      const r = canvas.getBoundingClientRect()
      const scale = Math.max(r.width / canvas.width, r.height / canvas.height)
      const x = Math.round((clientX - r.left - (r.width - canvas.width * scale) / 2) / scale)
      const y = Math.round((clientY - r.top - (r.height - canvas.height * scale) / 2) / scale)
      if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return false
      return ctx.getImageData(x, y, 1, 1).data[3] > ALPHA_HIT
    },
    click() {
      if (current === clickClip || pendingClick) return
      if (clickClip.readyState < READY) {
        upgrade(clickClip)
        pendingClick = true
        return
      }
      startClick()
    },
    destroy() {
      cancelAnimationFrame(raf)
      ;[...all, clickClip].forEach((v) => {
        v.pause()
        v.removeAttribute('src')
        v.load()
      })
    },
  }
}
