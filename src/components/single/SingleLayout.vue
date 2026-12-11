<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { workSlides, site } from '@/data/site'
import { revealContents, revealHead } from '@/composables/useReveal'
import SingleHead from './SingleHead.vue'
import NextBlock from './NextBlock.vue'
import RollLink from '@/components/RollLink.vue'

/**
 * Shared frame of the about, approach, stack and case pages: the big title,
 * a 640px column of body groups, the "next" teaser, the back link and footer.
 */
const props = defineProps({
  title: { type: String, required: true },
  slideId: { type: String, default: '' },
})
const root = ref(null)
const next = computed(() => {
  const i = workSlides.findIndex((s) => s.id === props.slideId)
  return i >= 0 && i < workSlides.length - 1 ? workSlides[i + 1] : null
})
let timer = null
let cleanups = []
const DELAY = 200

onMounted(() => {
  timer = setTimeout(() => {
    cleanups = [revealHead(root.value), revealContents(root.value)]
  }, DELAY)
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  cleanups.forEach((c) => c())
})
</script>

<template>
  <main ref="root" class="l-main" tabindex="-1">
    <div class="p-single">
      <SingleHead :title="title" />
      <section class="p-single-contents">
        <slot name="meta" />
        <slot />
      </section>
      <NextBlock v-if="next" :slide="next" />
      <div class="p-single-back">
        <RollLink to="/work" label="Back to work" />
      </div>
      <footer class="site-footer">
        <p class="site-footer__who u-en">{{ site.footer.name }}<span aria-hidden="true"> · </span>{{ site.footer.role }}</p>
        <p class="site-footer__line">{{ site.footer.line }}</p>
        <small class="site-footer__copy">{{ site.copyright }}</small>
      </footer>
    </div>
  </main>
</template>

<style>
.p-single-contents {
  width: 640px;
  max-width: 100%;
  margin-inline: auto;
}
@media (max-width: 767px) {
  .p-single-contents {
    width: 100%;
    padding-inline: 32px;
  }
}
.p-single-contents .category {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 64px;
}
@media (max-width: 767px) {
  .p-single-contents .category {
    margin-bottom: 32px;
  }
}
.p-single-contents .category__label {
  width: fit-content;
  background: var(--color-orange);
  border-radius: 100vmax;
  font-size: 12px;
  font-weight: 400;
  color: #fff;
  line-height: 1;
  padding: 9px 16px;
}
.p-single-contents .category__label--link {
  transition: opacity 0.3s var(--custom-ease);
}
@media (hover: hover) {
  .p-single-contents .category__label--link:hover {
    opacity: 0.8;
  }
}
.p-single-contents .scope {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 64px;
}
@media (max-width: 767px) {
  .p-single-contents .scope {
    margin-bottom: 32px;
  }
}
.p-single-contents .scope__title {
  font-size: 12px;
  font-weight: 700;
  line-height: 1.2;
}
.p-single-contents .scope__text {
  font-size: 12px;
  line-height: 1.5;
}
.body-group {
  display: flex;
  justify-content: space-between;
  margin-bottom: 56px;
}
@media (max-width: 767px) {
  .body-group {
    width: 100%;
    flex-direction: column;
    gap: 16px;
  }
}
.body-group__title {
  width: calc(100% - 480px);
  height: fit-content;
  overflow: hidden;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.5;
}
@media (min-width: 768px) {
  .body-group__title {
    padding-right: 10px;
  }
}
@media (max-width: 767px) {
  .body-group__title {
    width: 100%;
  }
}
.body-group__title span {
  display: block;
  transform: translateY(100%);
}
.body-group__contents {
  width: 480px;
  max-width: 100%;
}
@media (max-width: 767px) {
  .body-group__contents {
    width: 100%;
  }
}
.body-group__contents p {
  font-size: 16px;
  line-height: 2;
  margin-bottom: 16px;
  overflow-wrap: anywhere;
}
.body-group__contents .list {
  margin-bottom: 16px;
}
.body-group__contents .list li {
  font-size: 16px;
  line-height: 2;
  padding-left: 22px;
  position: relative;
  overflow-wrap: anywhere;
}
.body-group__contents .list li::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 12px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-orange);
}
.body-group__contents .caption {
  display: block;
  font-size: 10px;
  line-height: 1.5;
  opacity: 0.6;
  text-align: justify;
  margin-bottom: 16px;
}
.body-group__contents .image {
  width: 100%;
  height: auto;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 16px;
  background: #fff;
}
.body-group__contents .image img {
  width: 100%;
  height: auto;
  display: block;
}
.body-group__contents .image--narrow {
  width: 240px;
}
.body-group__contents .chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}
.body-group__contents .numbers {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}
.body-group__contents .numbers div {
  background: #fff;
  border-radius: 20px;
  padding: 18px 16px;
}
.body-group__contents .numbers dt {
  font-family: var(--font-en);
  font-size: 28px;
  line-height: 1;
  color: var(--color-orange);
  margin-bottom: 6px;
}
.body-group__contents .numbers dd {
  font-size: 12px;
  line-height: 1.4;
}
.body-group__contents .meta {
  font-size: 12px;
  line-height: 1.6;
  opacity: 0.7;
  margin-bottom: 8px;
}
.body-group__contents .sub {
  font-size: 16px;
  font-weight: 700;
  line-height: 1.6;
  margin-bottom: 4px;
}
.p-single-back {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding-bottom: 84px;
  position: relative;
  font-size: 64px;
  line-height: 1.2;
}
@media (max-width: 767px) {
  .p-single-back {
    justify-content: flex-start;
    padding-inline: 16px;
  }
  .p-single-back .roll-link {
    align-items: flex-end;
  }
  .p-single-back .roll__text {
    width: 240px;
  }
  .p-single-back .arrow {
    position: relative;
    top: -14px;
  }
}
.site-footer {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  padding: 0 40px 24px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--color-black);
}
.site-footer__who {
  font-size: 14px;
}
.site-footer__line,
.site-footer__copy {
  opacity: 0.5;
}
@media (max-width: 767px) {
  .site-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    padding: 0 16px 24px;
  }
}
</style>
