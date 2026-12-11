<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap } from '@/lib/gsap'
import { prefersReducedMotion, wait, windowLoaded } from '@/lib/env'
import { loading } from '@/data/site'

/**
 * The orange "Hey!" curtain shown while the hero loads: a half-transparent
 * orange filter, two lines of text and a slowly rotating ring of text.
 * Waits for the window load and the character (or 8 s), holds 3.5 s, fades.
 */
const props = defineProps({ ready: { type: Promise, required: true } })
const emit = defineEmits(['done'])

const root = ref(null)
// Two copies around the ring, joined by a non-breaking space so SVG text keeps the gap.
const ringText = `${loading.ring.trim()}\u00a0\u00a0${loading.ring.trim()}\u00a0\u00a0`
const filter = ref(null)
const texts = ref([])
let tl = null

const DELAY = 0.5
const FILTER_OPACITY = 0.5
const FILTER_DUR = 0.8
const TEXT_AT = 0.4
const TEXT_DUR = 0.7
const TEXT_STAGGER = 0.15
const HOLD = 3.5
const FADE = 0.8
const TIMEOUT = 8000

onMounted(async () => {
  await Promise.race([Promise.all([windowLoaded(), props.ready]), wait(TIMEOUT)])
  if (!root.value) return
  const reduced = prefersReducedMotion()
  tl = gsap.timeline({ delay: reduced ? 0 : DELAY })
  tl.to(filter.value, { opacity: FILTER_OPACITY, duration: reduced ? 0.01 : FILTER_DUR, ease: 'power2.out' }, 0)
  tl.fromTo(texts.value, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: reduced ? 0.01 : TEXT_DUR, ease: 'power2.out', stagger: reduced ? 0 : TEXT_STAGGER }, reduced ? 0 : TEXT_AT)
  tl.to(root.value, { autoAlpha: 0, duration: reduced ? 0.01 : FADE, ease: 'power2.out' }, `+=${reduced ? 1.2 : HOLD}`)
  tl.add(() => emit('done'))
})
onBeforeUnmount(() => tl?.kill())
</script>

<template>
  <div ref="root" class="p-index-loading" role="status" aria-label="Loading">
    <div class="p-index-loading__contents u-en">
      <div class="p-index-loading__contents-cover">
        <p :ref="(el) => (texts[0] = el)" class="text">{{ loading.text[0] }}<br />{{ loading.text[1] }}</p>
        <p :ref="(el) => (texts[1] = el)" class="title">{{ loading.title }}</p>
      </div>
      <svg class="circle" width="302" height="299" viewBox="0 0 302 302" aria-hidden="true" focusable="false">
        <defs>
          <path id="loading-ring" d="M151 31 a120 120 0 1 1 -0.01 0" />
        </defs>
        <text font-size="21" fill="#fff" letter-spacing="0.5">
          <textPath href="#loading-ring" textLength="752" lengthAdjust="spacing">{{ ringText }}</textPath>
        </text>
      </svg>
    </div>
    <div ref="filter" class="p-index-loading__filter" aria-hidden="true"></div>
  </div>
</template>

<style scoped>
.p-index-loading {
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100vh;
  height: 100svh;
  z-index: 9999;
}
.p-index-loading__contents {
  position: relative;
  z-index: 1;
}
.p-index-loading__contents-cover {
  position: relative;
  top: -10px;
}
.p-index-loading__contents-cover p {
  opacity: 0;
  visibility: hidden;
}
.text {
  font-size: 16px;
  color: #fff;
  text-align: center;
  margin-bottom: 16px;
  line-height: 1.3;
}
.title {
  font-size: 64px;
  color: #fff;
  line-height: 1;
  text-align: center;
}
.circle {
  position: absolute;
  top: 50%;
  left: 50%;
  translate: -50% -50%;
  animation: index-loading-circle 22s linear infinite;
  font-family: var(--font-en);
}
@keyframes index-loading-circle {
  to {
    rotate: 360deg;
  }
}
.p-index-loading__filter {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: var(--color-orange);
  z-index: 0;
}
@media (prefers-reduced-motion: reduce) {
  .circle {
    animation: none;
  }
}
</style>
