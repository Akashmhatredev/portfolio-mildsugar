<script setup>
import { computed } from 'vue'

/** The 40px page title, split into word masks for the slide-up reveal. */
const props = defineProps({ title: { type: String, required: true } })
const words = computed(() => props.title.split(' '))
</script>

<template>
  <div class="p-single-head">
    <h1 class="p-single-head__title" :aria-label="title">
      <template v-for="(w, i) in words" :key="i">
        <span class="char" aria-hidden="true"><span class="char__inner">{{ w }}</span></span>{{ i < words.length - 1 ? ' ' : '' }}
      </template>
    </h1>
  </div>
</template>

<style scoped>
.p-single-head {
  width: 1120px;
  max-width: 100%;
  margin-inline: auto;
  padding-top: 200px;
  padding-inline: 20px;
  margin-bottom: 56px;
}
@media (max-width: 767px) {
  .p-single-head {
    width: 100%;
    margin-bottom: 32px;
    padding-inline: 32px;
    padding-top: 160px;
  }
}
.p-single-head__title {
  font-size: 40px;
  font-weight: 700;
  line-height: 1.5;
}
@media (max-width: 767px) {
  .p-single-head__title {
    font-size: 28px;
  }
}
.char {
  display: inline-block;
  overflow: hidden;
  vertical-align: top;
}
.char__inner {
  display: block;
  opacity: 0;
  will-change: transform;
}
</style>
