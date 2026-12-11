<script setup>
import ArrowIcon from './ArrowIcon.vue'

/** A big Righteous link whose label rolls up on hover, followed by the orange arrow. */
defineProps({
  to: { type: [String, Object], default: null },
  href: { type: String, default: null },
  label: { type: String, required: true },
  external: { type: Boolean, default: false },
  download: { type: Boolean, default: false },
  arrow: { type: Boolean, default: true },
})
</script>

<template>
  <component
    :is="to ? 'RouterLink' : 'a'"
    class="roll-link u-en"
    :to="to || undefined"
    :href="href || undefined"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noopener' : undefined"
    :download="download || undefined"
  >
    <span class="roll">
      <span class="roll__text">{{ label }}</span>
      <span class="roll__text roll__text--clone" aria-hidden="true">{{ label }}</span>
    </span>
    <span v-if="external" class="u-sr">(opens in a new tab)</span>
    <ArrowIcon v-if="arrow" />
  </component>
</template>

<style scoped>
.roll-link {
  display: flex;
  align-items: center;
  gap: 24px;
  width: fit-content;
  line-height: 1;
}
.roll-link .arrow {
  width: 40px;
  height: auto;
  flex-shrink: 0;
}
</style>
