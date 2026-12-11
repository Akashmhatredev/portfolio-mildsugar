<script setup>
import { computed } from 'vue'
import { shots } from '@/data/shots'

/** A project's first screenshot inside a soft rounded "browser" tile, 280x280. */
const props = defineProps({ id: { type: String, required: true }, name: { type: String, default: '' }, tint: { type: String, default: '#ffd9a0' } })
const src = computed(() => (shots[props.id]?.[0] ? '/' + shots[props.id][0] : ''))
</script>

<template>
  <div class="tile" :style="{ '--tint': tint }">
    <span class="tile__blob" aria-hidden="true"></span>
    <div class="tile__window">
      <div class="tile__bar" aria-hidden="true"><i></i><i></i><i></i></div>
      <img v-if="src" :src="src" :alt="name ? `Screenshot of ${name}` : ''" loading="lazy" decoding="async" width="1440" height="900" />
    </div>
  </div>
</template>

<style scoped>
.tile {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.tile__blob {
  position: absolute;
  inset: 8% 4%;
  border-radius: 46% 54% 50% 50% / 52% 48% 52% 48%;
  background: var(--tint);
  transform: rotate(-8deg);
}
.tile__window {
  position: relative;
  width: 92%;
  aspect-ratio: 16 / 11.5;
  border-radius: 22px;
  background: #fff;
  box-shadow: 0 18px 40px rgba(60, 55, 40, 0.18);
  overflow: hidden;
  transform: rotate(-3deg);
}
.tile__bar {
  height: 24px;
  display: flex;
  align-items: center;
  gap: 5px;
  padding-left: 10px;
  background: #f1ede4;
}
.tile__bar i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--color-orange);
  opacity: 0.9;
}
.tile__bar i:nth-child(2) {
  opacity: 0.6;
}
.tile__bar i:nth-child(3) {
  opacity: 0.35;
}
.tile__window img {
  display: block;
  width: 100%;
  height: calc(100% - 24px);
  object-fit: cover;
  object-position: top;
}
</style>
