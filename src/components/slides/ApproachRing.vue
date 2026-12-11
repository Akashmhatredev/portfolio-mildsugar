<script setup>
import { computed } from 'vue'
import { approachSteps } from '@/data/profile'
import { prefersReducedMotion } from '@/lib/env'

/** Idea → Design → Develop → Integrate → Test → Deploy as pills on a ring, with a dot travelling around. */
const R = 102
const CX = 140
const CY = 140
const pills = computed(() =>
  approachSteps.map((s, i) => {
    const a = (-Math.PI / 2 + (i * 2 * Math.PI) / approachSteps.length)
    return { ...s, x: CX + Math.cos(a) * R, y: CY + Math.sin(a) * R, w: s.label.length * 7.4 + 22 }
  }),
)
const reduced = typeof window !== 'undefined' && prefersReducedMotion()
// <mpath> must reference a <path>, so the ring is two arcs starting at the top.
const ringPath = `M ${CX} ${CY - R} A ${R} ${R} 0 1 1 ${CX} ${CY + R} A ${R} ${R} 0 1 1 ${CX} ${CY - R}`
</script>

<template>
  <svg class="ring" viewBox="0 0 280 280" aria-hidden="true" focusable="false">
    <path id="approach-ring" :d="ringPath" fill="none" stroke="var(--color-orange)" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" opacity="0.7" />
    <g class="ring__arrow">
      <circle v-if="!reduced" r="7" fill="var(--color-black)">
        <animateMotion dur="9s" repeatCount="indefinite" rotate="auto">
          <mpath href="#approach-ring" />
        </animateMotion>
      </circle>
      <circle v-else :cx="CX" :cy="CY - R" r="7" fill="var(--color-black)" />
    </g>
    <g v-for="(p, i) in pills" :key="p.id" class="ring__pill" :style="{ animationDelay: `${i * 0.35}s` }">
      <rect :x="p.x - p.w / 2" :y="p.y - 15" :width="p.w" height="30" rx="15" fill="var(--color-orange)" />
      <text :x="p.x" :y="p.y + 5" text-anchor="middle" font-size="13" fill="#fff">{{ p.label }}</text>
    </g>
    <text :x="CX" :y="CY - 6" text-anchor="middle" font-size="12" fill="var(--color-black)" opacity="0.6">from idea</text>
    <text :x="CX" :y="CY + 14" text-anchor="middle" font-size="14" fill="var(--color-black)">to production</text>
  </svg>
</template>

<style scoped>
.ring {
  width: 100%;
  height: 100%;
  overflow: visible;
  font-family: var(--font-en);
}
.ring__pill {
  transform-box: fill-box;
  transform-origin: center;
  animation: ring-float 3.2s ease-in-out infinite;
}
@keyframes ring-float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-5px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ring__pill {
    animation: none;
  }
}
</style>
