<script setup>
/** A cluster of soft bubbles with the core technologies, gently floating. */
const bubbles = [
  { label: 'Vue.js', x: 96, y: 92, r: 58, big: true },
  { label: 'Python', x: 196, y: 70, r: 44, big: true },
  { label: 'PostgreSQL', x: 198, y: 170, r: 50, big: true },
  { label: 'Flask', x: 82, y: 190, r: 36 },
  { label: 'AWS', x: 140, y: 246, r: 30 },
  { label: 'Docker', x: 250, y: 240, r: 28 },
  { label: 'Databricks', x: 56, y: 262, r: 32 },
  { label: 'Redis', x: 262, y: 118, r: 22 },
  { label: 'Node', x: 30, y: 128, r: 22 },
]
</script>

<template>
  <svg class="cluster" viewBox="0 0 280 280" aria-hidden="true" focusable="false">
    <g v-for="(b, i) in bubbles" :key="b.label" class="cluster__bubble" :style="{ animationDelay: `${i * 0.4}s`, animationDuration: `${3 + (i % 3) * 0.6}s` }">
      <circle :cx="b.x" :cy="b.y" :r="b.r" :fill="b.big ? 'var(--color-orange)' : '#fff'" :stroke="b.big ? 'none' : 'var(--color-orange)'" stroke-width="3" />
      <text :x="b.x" :y="b.y + (b.big ? 6 : 5)" text-anchor="middle" :font-size="b.big ? 16 : 12" :fill="b.big ? '#fff' : 'var(--color-black)'">{{ b.label }}</text>
    </g>
  </svg>
</template>

<style scoped>
.cluster {
  width: 100%;
  height: 100%;
  overflow: visible;
  font-family: var(--font-en);
}
.cluster__bubble {
  transform-box: fill-box;
  transform-origin: center;
  animation: cluster-float ease-in-out infinite;
}
@keyframes cluster-float {
  0%,
  100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(3px, -7px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .cluster__bubble {
    animation: none;
  }
}
</style>
