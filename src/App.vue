<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { gsap } from '@/lib/gsap'
import { prefersReducedMotion } from '@/lib/env'
import SiteHeader from '@/components/SiteHeader.vue'

const route = useRoute()
const ns = computed(() => route.meta.ns || 'single')
const overlay = ref(null)
const announcer = ref('')
const WIPE = 0.6

// The orange wipe: grows from the bottom to cover the old page, then shrinks to the top off the new one.
function onLeave(el, done) {
  const d = prefersReducedMotion() ? 0.01 : WIPE
  gsap
    .timeline({ onComplete: done })
    .set(overlay.value, { transformOrigin: 'bottom', scaleY: 0, pointerEvents: 'auto' })
    .to(overlay.value, { scaleY: 1, duration: d, ease: 'power3.inOut' })
}
function onEnter(el, done) {
  window.scrollTo(0, 0)
  announcer.value = `Moved to ${document.title}`
  el.querySelector?.('main')?.focus({ preventScroll: true })
  const d = prefersReducedMotion() ? 0.01 : WIPE
  gsap
    .timeline({ onComplete: done })
    .set(overlay.value, { transformOrigin: 'top', scaleY: 1 })
    .to(overlay.value, { scaleY: 0, duration: d, ease: 'power3.inOut' })
    .set(overlay.value, { pointerEvents: 'none' })
}

onMounted(() => document.body.classList.remove('preload'))
</script>

<template>
  <div class="l-wrapper" :class="`l-wrapper--${ns}`">
    <SiteHeader :light="ns === 'home'" />
    <RouterView v-slot="{ Component }">
      <Transition mode="out-in" :css="false" @leave="onLeave" @enter="onEnter">
        <component :is="Component" :key="route.name === 'case' ? route.path : route.name" />
      </Transition>
    </RouterView>
    <p class="u-sr" role="status" aria-live="polite">{{ announcer }}</p>
    <div ref="overlay" class="l-transition" aria-hidden="true"></div>
  </div>
</template>
