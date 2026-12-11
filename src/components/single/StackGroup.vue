<script setup>
import { ref } from 'vue'
import { stackNotes } from '@/data/profile'
import { hasFinePointer } from '@/lib/env'

/** One skill group as soft pills; hovering or selecting a pill shows where that tool shows up in my work. */
const props = defineProps({ items: { type: Array, required: true } })
const active = ref(props.items[0])
const select = (item) => (active.value = item)
const hover = (item) => hasFinePointer() && select(item)
</script>

<template>
  <div class="stack-group">
    <div class="stack-group__pills" role="list">
      <button
        v-for="item in items"
        :key="item"
        class="stack-group__pill"
        :class="{ 'is-active': item === active }"
        type="button"
        role="listitem"
        :aria-pressed="item === active"
        @click="select(item)"
        @mouseenter="hover(item)"
        @focus="select(item)"
      >
        {{ item }}
      </button>
    </div>
    <p class="stack-group__note" aria-live="polite"><b>{{ active }}</b> {{ stackNotes[active] || '' }}</p>
  </div>
</template>

<style scoped>
.stack-group__pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.stack-group__pill {
  font-family: var(--font-en);
  font-size: 14px;
  line-height: 1;
  padding: 11px 16px;
  border-radius: 100vmax;
  background: #fff;
  color: var(--color-black);
  border: 2px solid var(--color-orange-soft);
  transition: background 0.3s var(--custom-ease), color 0.3s var(--custom-ease), transform 0.3s var(--custom-ease), border-color 0.3s var(--custom-ease);
}
.stack-group__pill.is-active {
  background: var(--color-orange);
  border-color: var(--color-orange);
  color: #fff;
  transform: translateY(-2px);
}
.stack-group__note {
  font-size: 14px;
  line-height: 1.7;
  min-height: 3.4em;
  margin-bottom: 8px;
}
.stack-group__note b {
  font-family: var(--font-en);
  font-weight: 400;
  color: var(--color-orange);
  margin-right: 6px;
}
@media (prefers-reduced-motion: reduce) {
  .stack-group__pill {
    transition: none;
  }
}
</style>
