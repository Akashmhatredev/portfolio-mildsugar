<script setup>
import { character, resolveCharacterMode } from '@/data/character'

/**
 * Small looping portraits of the character for the slides.
 * With the picture character they are crops of that picture: `wink` is the
 * head and shoulders, winking every few seconds; `wave` ends below the
 * pockets and blinks. Both float gently.
 * Otherwise they are the vector stand-in: `wink` (head only) and `wave`
 * (waist up, waving).
 */
const props = defineProps({ pose: { type: String, default: 'wink' } })

const pic = resolveCharacterMode() === 'image' ? character.image : null
const crop = pic?.crops?.[props.pose === 'wink' ? 'head' : 'bust']
const pct = (v) => `${v * 100}%`
const frameStyle = crop && { aspectRatio: `${crop.w * pic.size.width} / ${crop.h * pic.size.height}` }
// The whole picture, enlarged and offset so that only the crop shows.
const imageStyle = crop && { width: pct(1 / crop.w), left: pct(-crop.x / crop.w), top: pct(-crop.y / crop.h) }
// Eyelids sit over the eyes from the character config; `wink` closes only the second one.
const LID = 1.25
const lids = (crop && pic.eyes?.length === 2 ? (props.pose === 'wink' ? pic.eyes.slice(1) : pic.eyes) : []).map((eye) => ({
  left: pct((eye.x - pic.eyeSize.x * LID - crop.x) / crop.w),
  top: pct((eye.y - pic.eyeSize.y * LID - crop.y) / crop.h),
  width: pct((pic.eyeSize.x * LID * 2) / crop.w),
  height: pct((pic.eyeSize.y * LID * 2) / crop.h),
}))
</script>

<template>
  <span v-if="crop" class="mini-pic" :class="`mini-pic--${pose}`" :style="frameStyle" aria-hidden="true">
    <img class="mini-pic__img" :src="pic.src" :width="pic.size.width" :height="pic.size.height" :style="imageStyle" alt="" decoding="async" />
    <svg v-for="(lid, i) in lids" :key="i" class="mini-pic__lid" :style="lid" viewBox="0 0 20 24" preserveAspectRatio="none" focusable="false">
      <ellipse cx="10" cy="12" rx="10" ry="12" :fill="pic.skin" />
      <path d="M3.5 14 Q10 19 16.5 14" fill="none" stroke="#3a251d" stroke-width="1.7" stroke-linecap="round" />
    </svg>
  </span>

  <svg v-else-if="pose === 'wink'" class="mini mini--wink" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
    <g class="mini__head">
      <ellipse cx="62" cy="330" rx="40" ry="48" fill="#e6b48a" />
      <ellipse cx="538" cy="330" rx="40" ry="48" fill="#e6b48a" />
      <circle cx="300" cy="310" r="236" fill="#efc198" />
      <path d="M64 300 C64 90 164 50 300 50 C446 50 536 100 536 300 C500 250 450 206 380 190 C330 180 280 190 236 206 C176 230 110 258 64 300 Z" fill="#1d1d1d" />
      <path d="M276 66 C300 26 360 26 380 66 C352 50 310 50 276 66 Z" fill="#1d1d1d" />
      <path d="M156 222 C182 202 226 204 252 222" stroke="#1d1d1d" stroke-width="16" stroke-linecap="round" fill="none" />
      <path class="mini__browR" d="M348 222 C374 204 418 202 444 222" stroke="#1d1d1d" stroke-width="16" stroke-linecap="round" fill="none" />
      <ellipse cx="208" cy="318" rx="52" ry="58" fill="#fff" />
      <circle cx="212" cy="326" r="26" fill="#2a2420" />
      <circle cx="222" cy="314" r="9" fill="#fff" />
      <g class="mini__eyeR">
        <ellipse cx="392" cy="318" rx="52" ry="58" fill="#fff" />
        <circle cx="396" cy="326" r="26" fill="#2a2420" />
        <circle cx="406" cy="314" r="9" fill="#fff" />
      </g>
      <path class="mini__winkR" d="M340 326 Q392 364 444 326" stroke="#2a2420" stroke-width="12" fill="none" stroke-linecap="round" />
      <g fill="none" stroke="#1d1d1d" stroke-width="16">
        <rect x="136" y="256" width="144" height="122" rx="38" />
        <rect x="320" y="256" width="144" height="122" rx="38" />
        <path d="M280 310 H320" />
        <path d="M136 304 L84 292" stroke-linecap="round" />
        <path d="M464 304 L516 292" stroke-linecap="round" />
      </g>
      <path d="M302 348 C288 376 294 392 310 392" stroke="#d49a74" stroke-width="9" fill="none" stroke-linecap="round" />
      <path d="M236 428 C262 490 338 490 364 428 Z" fill="#7d2a2a" />
      <path d="M248 432 C270 452 330 452 352 432" fill="#fff" />
      <ellipse cx="148" cy="408" rx="30" ry="17" fill="#f29c82" opacity="0.5" />
      <ellipse cx="452" cy="408" rx="30" ry="17" fill="#f29c82" opacity="0.5" />
    </g>
  </svg>

  <svg v-else class="mini mini--wave" viewBox="0 0 600 760" aria-hidden="true" focusable="false">
    <path d="M160 760 C160 560 220 470 300 470 C380 470 440 560 440 760 Z" fill="#262626" />
    <path d="M232 474 Q300 520 368 474 Q300 500 232 474 Z" fill="#161616" />
    <rect x="270" y="400" width="60" height="90" rx="28" fill="#e6b48a" />
    <path d="M232 520 C150 560 150 660 200 700" stroke="#262626" stroke-width="60" stroke-linecap="round" fill="none" />
    <circle cx="204" cy="702" r="32" fill="#efc198" />
    <g class="mini__arm">
      <path d="M368 520 C440 500 470 420 470 340" stroke="#262626" stroke-width="60" stroke-linecap="round" fill="none" />
      <g class="mini__hand">
        <circle cx="470" cy="330" r="34" fill="#efc198" />
      </g>
    </g>
    <g class="mini__head mini__head--bob">
      <ellipse cx="122" cy="246" rx="30" ry="36" fill="#e6b48a" />
      <ellipse cx="478" cy="246" rx="30" ry="36" fill="#e6b48a" />
      <circle cx="300" cy="230" r="176" fill="#efc198" />
      <path d="M124 220 C124 70 200 40 300 40 C408 40 476 76 476 220 C450 184 410 150 356 140 C318 132 280 140 248 152 C206 170 158 190 124 220 Z" fill="#1d1d1d" />
      <path d="M190 160 C240 100 320 90 400 136 C340 120 260 130 230 180 Z" fill="#2a2a2a" />
      <path d="M194 156 C212 142 244 142 262 156" stroke="#1d1d1d" stroke-width="12" stroke-linecap="round" fill="none" />
      <path d="M338 156 C356 142 388 142 406 156" stroke="#1d1d1d" stroke-width="12" stroke-linecap="round" fill="none" />
      <ellipse cx="232" cy="236" rx="38" ry="42" fill="#fff" />
      <ellipse cx="368" cy="236" rx="38" ry="42" fill="#fff" />
      <circle cx="236" cy="242" r="19" fill="#2a2420" />
      <circle cx="372" cy="242" r="19" fill="#2a2420" />
      <circle cx="243" cy="232" r="6" fill="#fff" />
      <circle cx="379" cy="232" r="6" fill="#fff" />
      <g fill="none" stroke="#1d1d1d" stroke-width="12">
        <rect x="180" y="192" width="104" height="90" rx="28" />
        <rect x="316" y="192" width="104" height="90" rx="28" />
        <path d="M284 232 H316" />
        <path d="M180 226 L142 218" stroke-linecap="round" />
        <path d="M420 226 L458 218" stroke-linecap="round" />
      </g>
      <path d="M302 258 C292 278 296 290 308 290" stroke="#d49a74" stroke-width="7" fill="none" stroke-linecap="round" />
      <path d="M254 318 C278 350 322 350 346 318" stroke="#2a2420" stroke-width="10" fill="none" stroke-linecap="round" />
      <ellipse cx="190" cy="300" rx="22" ry="12" fill="#f29c82" opacity="0.5" />
      <ellipse cx="410" cy="300" rx="22" ry="12" fill="#f29c82" opacity="0.5" />
    </g>
  </svg>
</template>

<style scoped>
.mini {
  width: 100%;
  height: 100%;
  overflow: visible;
}
.mini-pic {
  display: block;
  position: relative;
  height: 100%;
  max-width: 100%;
  margin: 0 auto;
  overflow: hidden;
  /* the crop ends mid-body: let it fade out instead of stopping at a hard line */
  -webkit-mask-image: linear-gradient(#000 86%, transparent);
  mask-image: linear-gradient(#000 86%, transparent);
  animation: mini-float 3.6s ease-in-out infinite;
}
/* the slide sizes any image to its box; the crop needs its own size */
.mini-pic .mini-pic__img {
  position: absolute;
  max-width: none;
  height: auto;
  object-fit: fill;
}
.mini-pic__lid {
  position: absolute;
  opacity: 0;
  animation: mini-lid 4.5s ease-in-out infinite;
}
.mini-pic--wave .mini-pic__lid {
  animation-name: mini-lid-blink;
}
@keyframes mini-float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-1.6%);
  }
}
@keyframes mini-lid {
  0%,
  62%,
  76%,
  100% {
    opacity: 0;
  }
  66%,
  72% {
    opacity: 1;
  }
}
@keyframes mini-lid-blink {
  0%,
  46%,
  50%,
  94%,
  98%,
  100% {
    opacity: 0;
  }
  47.5%,
  49%,
  95.5%,
  97% {
    opacity: 1;
  }
}
.mini__eyeR,
.mini__winkR,
.mini__browR {
  transform-box: fill-box;
  transform-origin: center;
}
.mini__eyeR {
  animation: mini-wink 4.5s ease-in-out infinite;
}
.mini__winkR {
  opacity: 0;
  animation: mini-wink-line 4.5s ease-in-out infinite;
}
.mini__browR {
  animation: mini-brow 4.5s ease-in-out infinite;
}
@keyframes mini-wink {
  0%,
  62%,
  76%,
  100% {
    transform: scaleY(1);
    opacity: 1;
  }
  66%,
  72% {
    transform: scaleY(0.05);
    opacity: 0;
  }
}
@keyframes mini-wink-line {
  0%,
  62%,
  76%,
  100% {
    opacity: 0;
  }
  66%,
  72% {
    opacity: 1;
  }
}
@keyframes mini-brow {
  0%,
  62%,
  76%,
  100% {
    transform: translateY(0);
  }
  66%,
  72% {
    transform: translateY(8px);
  }
}
.mini__hand {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: mini-wave 1.4s ease-in-out infinite;
}
.mini__head--bob {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: mini-bob 2.8s ease-in-out infinite;
}
@keyframes mini-wave {
  0%,
  100% {
    transform: rotate(-16deg);
  }
  50% {
    transform: rotate(18deg);
  }
}
@keyframes mini-bob {
  0%,
  100% {
    transform: rotate(-2deg);
  }
  50% {
    transform: rotate(3deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .mini-pic,
  .mini-pic__lid,
  .mini__eyeR,
  .mini__winkR,
  .mini__browR,
  .mini__hand,
  .mini__head--bob {
    animation: none;
  }
}
</style>
