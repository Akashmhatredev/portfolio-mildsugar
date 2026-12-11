<script setup>
defineProps({ title: { type: String, required: true } })
</script>

<template>
  <div class="body-group">
    <h2 class="body-group__title"><span>{{ title }}</span></h2>
    <div class="body-group__contents"><slot /></div>
  </div>
</template>
