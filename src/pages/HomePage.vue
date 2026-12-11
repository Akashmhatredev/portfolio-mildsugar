<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap } from '@/lib/gsap'
import { isMobile, isNight, prefersReducedMotion } from '@/lib/env'
import { home, site } from '@/data/site'
import { resolveCharacterMode } from '@/data/character'
import { createStalker } from '@/composables/useStalker'
import LoadingScreen from '@/components/LoadingScreen.vue'
import RollLink from '@/components/RollLink.vue'
import RoomBackdrop from '@/character/RoomBackdrop.vue'
import CharacterRenderer from '@/character/CharacterRenderer.vue'

// The loading curtain plays once per session, like the reference.
let loadingShown = false

const showLoading = ref(!loadingShown)
const night = isNight()
// The picture character stands in front of the desk: the room shows its floor, and
// the figure is sized to the window height so its feet stay in view.
const standing = resolveCharacterMode() === 'image'
const wrap = ref(null)
const charBox = ref(null)
const renderer = ref(null)
const side = ref(null)
const sign = ref(null)
const stalkerEl = ref(null)

let stalker = null
let clicked = false
let opened = false
let openTl = null
let lastMove = 0
let mobile = false
let el = null
let resolveReady
const ready = new Promise((r) => (resolveReady = r))

const MOVE_THROTTLE = 100
const PANEL_DUR = 1.25
const PANEL_EASE = 'elastic.out(1, 0.62)'

const hot = (e) => !clicked && !!renderer.value?.hitTest(e.clientX, e.clientY)

function onMove(e) {
  const now = performance.now()
  if (now - lastMove < MOVE_THROTTLE) return
  lastMove = now
  const h = hot(e)
  charBox.value.style.cursor = h ? 'pointer' : ''
  if (stalker) h ? stalker.show(e) : stalker.hide()
}
function onLeave() {
  charBox.value.style.cursor = ''
  stalker?.hide()
}
function trigger() {
  if (clicked) return
  clicked = true
  renderer.value.click()
  renderer.value.sleepEl && gsap.set(renderer.value.sleepEl, { autoAlpha: 0 })
  charBox.value.style.cursor = ''
  stalker?.hide()
  el.removeAttribute('role')
  el.removeAttribute('aria-label')
  el.tabIndex = -1
  el.blur()
}
function onClick(e) {
  if (hot(e)) trigger()
}
function onKey(e) {
  if (e.key !== 'Enter' && e.key !== ' ') return
  e.preventDefault()
  trigger()
}
function unlock() {
  document.body.classList.remove('is-scroll-locked')
}

// Called when the click pose passes its halfway point: slide the profile in.
function openPanel() {
  if (opened) return
  opened = true
  const s = side.value
  const reduced = prefersReducedMotion()
  const dur = reduced ? 0.01 : PANEL_DUR
  const ease = reduced ? 'none' : PANEL_EASE
  s.removeAttribute('inert')
  sign.value?.classList.add('is-on')
  openTl = gsap.timeline()
  openTl.set(s, { opacity: 1, pointerEvents: 'auto' }, 0)
  if (mobile) {
    const y = window.innerHeight - s.getBoundingClientRect().top
    openTl.fromTo(s, { y }, { y: 0, duration: dur, ease }, 0)
    openTl.call(unlock)
    return
  }
  openTl.to(wrap.value, { x: -s.offsetWidth / 2, duration: reduced ? 0.01 : 1, ease: 'power3.out' }, 0)
  openTl.fromTo(s, { xPercent: 100 }, { xPercent: 0, duration: dur, ease }, 0)
}

onMounted(() => {
  mobile = isMobile()
  loadingShown = true
  stalker = createStalker(stalkerEl.value)
  el = renderer.value.el
  el.addEventListener('click', onClick)
  el.addEventListener('keydown', onKey)
  charBox.value.addEventListener('pointermove', onMove)
  charBox.value.addEventListener('pointerleave', onLeave)
  if (mobile) document.body.classList.add('is-scroll-locked')
})
onBeforeUnmount(() => {
  stalker?.destroy()
  openTl?.kill()
  unlock()
  el?.removeEventListener('click', onClick)
  el?.removeEventListener('keydown', onKey)
  charBox.value?.removeEventListener('pointermove', onMove)
  charBox.value?.removeEventListener('pointerleave', onLeave)
})
</script>

<template>
  <main class="l-main" tabindex="-1">
    <div class="p-index">
      <h1 class="u-sr">{{ site.name }}</h1>
      <LoadingScreen v-if="showLoading" :ready="ready" @done="showLoading = false" />
      <div class="p-index-contents">
        <div ref="wrap" class="p-indxe-contents__video">
          <div class="room" aria-hidden="true"><RoomBackdrop :night="night" :standing="standing" /></div>
          <div ref="charBox" class="character" :class="{ 'character--standing': standing }">
            <CharacterRenderer ref="renderer" :night="night" :label="home.characterLabel" @half="openPanel" @ready="resolveReady" />
          </div>
        </div>

        <div ref="side" class="p-index-contents__side" inert>
          <div class="p-index-contents__side-cover">
            <div class="p-index-contents__side-head">
              <p class="p-index-contents__side-hey u-en">{{ home.hey }}</p>
              <p class="p-index-contents__side-profile-en u-en">
                <template v-for="(line, i) in home.intro" :key="line">{{ line }}<br v-if="i < home.intro.length - 1" /></template>
              </p>
            </div>
            <div class="p-index-contents__side-profile-ja">{{ home.body }}</div>
            <ul class="p-index-contents__side-tags" aria-label="Focus areas">
              <li v-for="t in home.tags" :key="t" class="tag">{{ t }}</li>
            </ul>
            <div class="p-index-contents__side-gif">
              <span ref="sign" class="signature" aria-hidden="true">{{ home.signature }}</span>
            </div>
          </div>
          <div class="p-index-contents__side-link u-en">
            <RollLink to="/work" :label="home.link" />
          </div>
        </div>

        <div ref="stalkerEl" class="stalker stalker--hey u-en" data-stalker aria-hidden="true">Hey!</div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.p-index-contents {
  width: 100%;
  height: 100vh;
  background: var(--color-white);
  overflow: clip;
  position: relative;
}
@media (max-width: 767px) {
  .p-index-contents {
    height: auto;
  }
}
.p-indxe-contents__video {
  width: 100%;
  height: 100%;
  background: var(--color-white);
}
@media (min-width: 768px) {
  .p-indxe-contents__video {
    position: relative;
    top: 10%;
  }
}
@media (max-width: 767px) {
  .p-indxe-contents__video {
    position: sticky;
    top: 0;
    left: 0;
    height: 100vh;
    height: 100svh;
  }
}
.room {
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}
@media (max-width: 767px) {
  .room {
    top: 8%;
  }
}
.character {
  --character-size: max(100vh, 56.25vw);
  position: absolute;
  top: 0;
  left: 50%;
  transform: translate(-50%);
  width: 70%;
  height: 100%;
  z-index: 1;
}
@media (max-width: 767px) {
  .character {
    --character-size: max(100svh, 56.25vw);
    width: 100%;
    top: 8%;
  }
}
.character--standing {
  --character-size: 100vh;
}
@media (max-width: 767px) {
  .character--standing {
    --character-size: 100svh;
  }
}

.p-index-contents__side {
  opacity: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 720px;
  min-width: 720px;
  background: var(--color-white);
  border-radius: 40px 0 0 40px;
  padding: 64px 64px 38px;
  z-index: 2;
}
@media (min-width: 768px) {
  .p-index-contents__side {
    height: 100vh;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--color-orange) transparent;
  }
  .p-index-contents__side::-webkit-scrollbar {
    width: 5px;
  }
  .p-index-contents__side::-webkit-scrollbar-track {
    background: transparent;
  }
  .p-index-contents__side::-webkit-scrollbar-thumb {
    background: var(--color-orange);
    border-radius: 100vmax;
  }
}
@media (max-width: 980px) {
  .p-index-contents__side {
    width: 600px;
    min-width: 600px;
  }
}
@media (max-width: 767px) {
  .p-index-contents__side {
    position: relative;
    top: 0;
    right: auto;
    left: auto;
    width: 100%;
    min-width: 100%;
    height: auto;
    margin-top: -20vh;
    margin-top: -20svh;
    border-radius: 40px 40px 0 0;
    gap: 80px;
    padding: 32px;
  }
}
.p-index-contents__side-head {
  margin-bottom: 32px;
}
@media (max-width: 767px) {
  .p-index-contents__side-head {
    margin-bottom: 24px;
  }
}
.p-index-contents__side-hey {
  font-size: 120px;
  line-height: 1;
  margin-bottom: 16px;
}
@media (max-width: 767px) {
  .p-index-contents__side-hey {
    font-size: 84px;
    margin-bottom: 8px;
  }
}
@media (max-width: 430px) {
  .p-index-contents__side-hey {
    font-size: 76px;
  }
}
.p-index-contents__side-profile-en {
  font-size: 48px;
  line-height: 1.1;
}
@media (max-width: 980px) {
  .p-index-contents__side-profile-en {
    font-size: 38px;
  }
}
.p-index-contents__side-profile-ja {
  font-size: 16px;
  text-align: justify;
  line-height: 1.6;
  margin-bottom: 8px;
}
@media (max-width: 980px) {
  .p-index-contents__side-profile-ja {
    font-size: 14px;
  }
}
@media (max-width: 767px) {
  .p-index-contents__side-profile-ja {
    font-size: 16px;
  }
}
.p-index-contents__side-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0 8px;
}
.p-index-contents__side-gif {
  width: 268px;
  max-width: 100%;
  margin-left: auto;
  margin-top: 8px;
  text-align: right;
}
.signature {
  display: inline-block;
  font-family: var(--font-hand);
  font-size: 44px;
  line-height: 1;
  color: var(--color-black);
  transform: rotate(-6deg);
  clip-path: inset(-20% 100% -20% -10%);
}
.signature.is-on {
  animation: signature-write 1.6s 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}
@keyframes signature-write {
  to {
    clip-path: inset(-20% -10% -20% -10%);
  }
}
.p-index-contents__side-link {
  width: fit-content;
  margin-left: auto;
  font-size: 64px;
  line-height: 1;
}
@media (max-width: 980px) {
  .p-index-contents__side-link {
    font-size: 54px;
  }
}
@media (max-width: 767px) {
  .p-index-contents__side-link {
    font-size: 64px;
    line-height: 0.8;
  }
  .p-index-contents__side-link :deep(.roll-link) {
    align-items: flex-end;
  }
  .p-index-contents__side-link :deep(.roll__text) {
    width: 257px;
  }
  .p-index-contents__side-link :deep(.arrow) {
    position: relative;
    top: -4px;
  }
}
@media (max-width: 430px) {
  .p-index-contents__side-link {
    font-size: 58px;
  }
}
@media (min-width: 768px) {
  .p-index-contents__side-link :deep(.roll__text) {
    width: fit-content;
    white-space: nowrap;
  }
}
@media (prefers-reduced-motion: reduce) {
  .signature.is-on {
    animation: none;
    clip-path: none;
  }
}
</style>
