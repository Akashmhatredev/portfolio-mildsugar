<script setup>
defineProps({ color: { type: String, default: 'var(--color-orange)' } })
</script>

<template>
  <svg class="arrow" width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
    <path d="M6 34 L32 8" :stroke="color" stroke-width="6.4" stroke-linecap="round" />
    <path d="M12 6 H34 V28" :stroke="color" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
</template>
