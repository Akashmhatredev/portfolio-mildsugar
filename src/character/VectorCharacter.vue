<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { gsap } from '@/lib/gsap'
import { prefersReducedMotion } from '@/lib/env'

/**
 * Vector stand-in for the hero character, used until real clips or a GLB are
 * configured in src/data/character.js. An original chibi developer: big head,
 * square glasses, black sweater, sitting on a chair behind a laptop. It types,
 * blinks, stretches every 17 s, follows the pointer with its eyes, and waves
 * when clicked. At night it sleeps until clicked.
 */
const props = defineProps({
  night: { type: Boolean, default: false },
  label: { type: String, default: 'Talk to the character' },
})
const emit = defineEmits(['half', 'ready'])

const root = ref(null)
const figure = ref(null)
const head = ref(null)
const eyes = ref(null)
const pupils = ref(null)
const lids = ref(null)
const browL = ref(null)
const browR = ref(null)
const mouth = ref(null)
const mouthOpen = ref(null)
const armL = ref(null)
const armR = ref(null)
const handL = ref(null)
const handR = ref(null)
const zzz = ref(null)

const IDLE_EVERY = 17
let clicked = false
let halfSent = false
let reduced = false
let typingTl = null
let breath = null
let blinkCall = null
let idleCall = null
let idleTl = null
let clickTl = null
let pxL, pyL

function blink() {
  if (props.night || clicked) return
  gsap.to(eyes.value, { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.08, yoyo: true, repeat: 1 })
  blinkCall = gsap.delayedCall(2.5 + Math.random() * 2.5, blink)
}

function startTyping() {
  typingTl?.kill()
  typingTl = gsap.timeline({ repeat: -1 })
  typingTl.to(handL.value, { y: -14, duration: 0.16, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)
  typingTl.to(handR.value, { y: -14, duration: 0.16, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0.16)
}

function playIdle() {
  if (clicked || props.night) return
  idleTl?.kill()
  idleTl = gsap.timeline({ onComplete: () => (idleCall = gsap.delayedCall(IDLE_EVERY, playIdle)) })
  if (Math.random() < 0.5) {
    // stretch: both arms up, head back
    typingTl?.pause()
    idleTl
      .to([armL.value, armR.value], { rotation: (i) => (i ? 70 : -70), svgOrigin: (i) => (i ? '820 960' : '620 960'), duration: 0.5, ease: 'power2.out' }, 0)
      .to(head.value, { y: -22, rotation: -4, svgOrigin: '720 760', duration: 0.5, ease: 'power2.out' }, 0)
      .to({}, { duration: 0.7 })
      .to([armL.value, armR.value], { rotation: 0, duration: 0.5, ease: 'power2.inOut' })
      .to(head.value, { y: 0, rotation: 0, duration: 0.5, ease: 'power2.inOut' }, '<')
      .add(() => typingTl?.play())
  } else {
    // rhythm: head bobs side to side
    idleTl.to(head.value, { rotation: -7, svgOrigin: '720 760', duration: 0.3, ease: 'sine.inOut' }).to(head.value, { rotation: 7, duration: 0.35, ease: 'sine.inOut', yoyo: true, repeat: 3 }).to(head.value, { rotation: 0, duration: 0.3, ease: 'sine.inOut' })
  }
}

function wave(tl, at) {
  tl.to(armR.value, { rotation: -115, svgOrigin: '820 960', duration: 0.45, ease: 'back.out(1.4)' }, at)
    .to(handR.value, { rotation: 18, svgOrigin: '790 1200', duration: 0.16, yoyo: true, repeat: 7, ease: 'sine.inOut' }, at + 0.4)
    .to([browL.value, browR.value], { y: -16, duration: 0.3, ease: 'power2.out' }, at)
    .to(mouth.value, { autoAlpha: 0, duration: 0.15 }, at)
    .to(mouthOpen.value, { autoAlpha: 1, duration: 0.2 }, at + 0.05)
    .to(head.value, { rotation: 6, svgOrigin: '720 760', duration: 0.45, ease: 'power2.out' }, at)
    .to(armL.value, { rotation: -12, svgOrigin: '620 960', duration: 0.4, ease: 'power2.out' }, at)
}

function click() {
  if (clicked) return
  clicked = true
  blinkCall?.kill()
  idleCall?.kill()
  idleTl?.kill()
  typingTl?.pause()
  clickTl?.kill()
  clickTl = gsap.timeline()
  if (reduced) {
    clickTl.set([armL.value, armR.value, head.value], { rotation: 0 })
    clickTl.set(mouth.value, { autoAlpha: 0 }).set(mouthOpen.value, { autoAlpha: 1 })
    if (props.night) clickTl.set(lids.value, { autoAlpha: 0 }).set(eyes.value, { autoAlpha: 1 }).set(zzz.value, { autoAlpha: 0 })
    clickTl.add(() => {
      halfSent = true
      emit('half')
    })
    return
  }
  let at = 0
  if (props.night) {
    // wake up: zzz fades, eyes open, a stretch
    clickTl.to(zzz.value, { autoAlpha: 0, duration: 0.3 }, 0)
    clickTl.to(lids.value, { autoAlpha: 0, duration: 0.2 }, 0.2).to(eyes.value, { autoAlpha: 1, duration: 0.2 }, 0.2)
    clickTl.to([armL.value, armR.value], { rotation: (i) => (i ? 70 : -70), svgOrigin: (i) => (i ? '820 960' : '620 960'), duration: 0.5, ease: 'power2.out' }, 0.2)
    clickTl.to([armL.value, armR.value], { rotation: 0, duration: 0.4, ease: 'power2.inOut' }, 1.1)
    at = 1.5
  }
  wave(clickTl, at)
  clickTl.add(() => {
    halfSent = true
    emit('half')
  }, at + 1.2)
  // settle into a relaxed, smiling pose and hold it
  clickTl.to(armR.value, { rotation: -70, duration: 0.5, ease: 'power2.inOut' }, at + 1.9)
  clickTl.to(head.value, { rotation: 0, duration: 0.5, ease: 'power2.inOut' }, at + 1.9)
}

function hitTest(clientX, clientY) {
  const t = document.elementFromPoint(clientX, clientY)
  return !!t && figure.value.contains(t)
}

function onPointer(e) {
  if (clicked || reduced) return
  const nx = (e.clientX / window.innerWidth) * 2 - 1
  const ny = (e.clientY / window.innerHeight) * 2 - 1
  pxL(nx * 14)
  pyL(ny * 10)
}

onMounted(() => {
  reduced = prefersReducedMotion()
  pxL = gsap.quickTo(pupils.value, 'x', { duration: 0.25, ease: 'power2' })
  pyL = gsap.quickTo(pupils.value, 'y', { duration: 0.25, ease: 'power2' })
  gsap.set(mouthOpen.value, { autoAlpha: 0 })
  if (props.night) {
    gsap.set(eyes.value, { autoAlpha: 0 })
    gsap.set(lids.value, { autoAlpha: 1 })
    gsap.set(zzz.value, { autoAlpha: 1 })
    gsap.set(head.value, { rotation: 5, svgOrigin: '720 760' })
    gsap.set(mouth.value, { attr: { d: 'M672 722 C700 740 740 740 768 722' } })
  } else {
    gsap.set(lids.value, { autoAlpha: 0 })
    gsap.set(zzz.value, { autoAlpha: 0 })
  }
  if (!reduced) {
    breath = gsap.to(figure.value, { y: -8, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' })
    if (!props.night) {
      startTyping()
      blinkCall = gsap.delayedCall(2, blink)
      idleCall = gsap.delayedCall(IDLE_EVERY, playIdle)
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
  }
  emit('ready')
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onPointer)
  ;[typingTl, breath, idleTl, clickTl].forEach((t) => t?.kill())
  ;[blinkCall, idleCall].forEach((c) => c?.kill())
})

defineExpose({ el: root, hitTest, click, ready: Promise.resolve() })
</script>

<template>
  <svg
    ref="root"
    class="vchar"
    viewBox="0 0 1440 1440"
    data-character-canvas
    role="button"
    tabindex="0"
    :aria-label="label"
  >
    <g ref="figure" class="vchar__figure" data-hit>
      <!-- chair -->
      <rect x="450" y="870" width="540" height="520" rx="80" fill="#d6b48c" />
      <rect x="474" y="894" width="492" height="470" rx="66" fill="#c39d73" />
      <rect x="520" y="1380" width="30" height="60" fill="#2b2b2b" />
      <rect x="890" y="1380" width="30" height="60" fill="#2b2b2b" />
      <!-- torso -->
      <path d="M452 1440 C452 1020 530 860 720 860 C910 860 988 1020 988 1440 Z" fill="#262626" />
      <path d="M626 866 Q720 936 814 866 Q720 904 626 866 Z" fill="#161616" />
      <!-- neck -->
      <rect x="668" y="760" width="104" height="130" rx="44" fill="#e6b48a" />
      <!-- arms -->
      <g ref="armL">
        <path d="M560 950 C440 1010 430 1130 500 1200 C536 1232 606 1232 650 1198" stroke="#262626" stroke-width="112" stroke-linecap="round" fill="none" />
        <circle ref="handL" cx="656" cy="1196" r="56" fill="#efc198" />
      </g>
      <g ref="armR">
        <path d="M880 950 C1000 1010 1010 1130 940 1200 C904 1232 834 1232 790 1198" stroke="#262626" stroke-width="112" stroke-linecap="round" fill="none" />
        <circle ref="handR" cx="784" cy="1196" r="56" fill="#efc198" />
      </g>
      <!-- laptop lid facing the viewer -->
      <rect x="534" y="1126" width="372" height="260" rx="28" fill="#464b54" />
      <rect x="552" y="1144" width="336" height="224" rx="20" fill="#565c66" />
      <circle cx="720" cy="1256" r="28" fill="#fea831" />
      <!-- head -->
      <g ref="head">
        <ellipse cx="462" cy="610" rx="48" ry="58" fill="#e6b48a" />
        <ellipse cx="978" cy="610" rx="48" ry="58" fill="#e6b48a" />
        <ellipse cx="720" cy="590" rx="276" ry="278" fill="#efc198" />
        <!-- hair -->
        <path d="M444 580 C444 350 560 300 720 300 C890 300 996 360 996 580 C960 520 900 470 820 452 C760 440 700 452 650 470 C580 496 500 530 444 580 Z" fill="#1d1d1d" />
        <path d="M600 470 C640 400 760 380 850 430 C790 420 700 440 650 500 Z" fill="#2a2a2a" />
        <path d="M690 318 C720 270 790 270 812 318 C780 300 730 302 690 318 Z" fill="#1d1d1d" />
        <!-- brows -->
        <path ref="browL" d="M556 486 C586 464 638 466 668 486" stroke="#1d1d1d" stroke-width="18" stroke-linecap="round" fill="none" />
        <path ref="browR" d="M772 486 C802 466 854 464 884 486" stroke="#1d1d1d" stroke-width="18" stroke-linecap="round" fill="none" />
        <!-- eyes -->
        <g ref="eyes">
          <ellipse cx="614" cy="598" rx="60" ry="66" fill="#fff" />
          <ellipse cx="826" cy="598" rx="60" ry="66" fill="#fff" />
          <g ref="pupils">
            <circle cx="618" cy="606" r="30" fill="#2a2420" />
            <circle cx="830" cy="606" r="30" fill="#2a2420" />
            <circle cx="630" cy="592" r="10" fill="#fff" />
            <circle cx="842" cy="592" r="10" fill="#fff" />
          </g>
        </g>
        <g ref="lids">
          <path d="M556 606 Q614 650 672 606" stroke="#2a2420" stroke-width="14" fill="none" stroke-linecap="round" />
          <path d="M768 606 Q826 650 884 606" stroke="#2a2420" stroke-width="14" fill="none" stroke-linecap="round" />
        </g>
        <!-- glasses -->
        <g fill="none" stroke="#1d1d1d" stroke-width="18">
          <rect x="532" y="526" width="164" height="140" rx="44" />
          <rect x="744" y="526" width="164" height="140" rx="44" />
          <path d="M696 586 H744" />
          <path d="M532 580 L470 566" stroke-linecap="round" />
          <path d="M908 580 L970 566" stroke-linecap="round" />
        </g>
        <!-- nose, mouth, cheeks -->
        <path d="M722 632 C706 664 712 684 730 684" stroke="#d49a74" stroke-width="10" fill="none" stroke-linecap="round" />
        <path ref="mouth" d="M656 722 C690 766 750 766 784 722" stroke="#2a2420" stroke-width="14" fill="none" stroke-linecap="round" />
        <path ref="mouthOpen" d="M648 716 C676 800 764 800 792 716 Z" fill="#7d2a2a" />
        <ellipse cx="546" cy="700" rx="36" ry="20" fill="#f29c82" opacity="0.5" />
        <ellipse cx="894" cy="700" rx="36" ry="20" fill="#f29c82" opacity="0.5" />
      </g>
    </g>
    <!-- zzz (night) -->
    <g ref="zzz" class="vchar__zzz" aria-hidden="true">
      <text x="960" y="380" font-size="70" fill="#fea831">z</text>
      <text x="1020" y="300" font-size="92" fill="#fea831">z</text>
      <text x="1096" y="210" font-size="118" fill="#fea831">Z</text>
    </g>
  </svg>
</template>

<style scoped>
.vchar {
  position: absolute;
  top: 50%;
  left: 50%;
  display: block;
  width: var(--character-size);
  height: var(--character-size);
  transform: translate(-50%, -48%);
  overflow: visible;
  pointer-events: none;
}
.vchar__figure {
  pointer-events: visiblePainted;
  filter: drop-shadow(0 30px 40px rgba(20, 40, 50, 0.25));
}
.vchar__zzz text {
  font-family: var(--font-en);
  animation: vchar-zzz 2.4s ease-in-out infinite;
}
.vchar__zzz text:nth-child(2) {
  animation-delay: 0.5s;
}
.vchar__zzz text:nth-child(3) {
  animation-delay: 1s;
}
@keyframes vchar-zzz {
  0% {
    opacity: 0;
    transform: translate(0, 12px);
  }
  30% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(14px, -40px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .vchar__zzz text {
    animation: none;
  }
}
</style>
