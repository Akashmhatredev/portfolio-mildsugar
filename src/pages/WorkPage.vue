<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fontsReady } from '@/lib/env'
import { workSlides, contact, site } from '@/data/site'
import { createSlideshow } from '@/composables/useSlideshow'
import { createStalker } from '@/composables/useStalker'
import SlideVisual from '@/components/slides/SlideVisual.vue'
import ContactLinks from '@/components/ContactLinks.vue'
import ArrowIcon from '@/components/ArrowIcon.vue'

const route = useRoute()
const router = useRouter()
const root = ref(null)
const stalkerEl = ref(null)
const mains = []
const backgrounds = []
const navBtns = []
let show = null
let stalker = null

const indexOf = (id) => workSlides.findIndex((s) => s.id === id)

onMounted(async () => {
  const slides = workSlides.map((s, i) => ({ id: s.id, main: mains[i], background: backgrounds[i] || null }))
  const nav = workSlides.map((s, i) => ({ id: s.id, button: navBtns[i] }))
  stalker = createStalker(stalkerEl.value, [...root.value.querySelectorAll('a.p-case-contents__main-item')])
  show = createSlideshow({
    root: root.value,
    slides,
    nav,
    stalker,
    initial: Math.max(indexOf(route.query.slide), 0),
    onChange(id, i) {
      const query = i === 0 ? {} : { slide: id }
      if ((route.query.slide || '') !== (query.slide || '')) router.replace({ query })
    },
  })
  await fontsReady()
  show.start()
})
watch(
  () => route.query.slide,
  (id) => show?.go(Math.max(indexOf(id), 0)),
)
onBeforeUnmount(() => {
  show?.destroy()
  stalker?.destroy()
})
</script>

<template>
  <main class="l-main" tabindex="-1">
    <div class="p-case">
      <h1 class="u-sr">Work</h1>
      <div ref="root" class="p-case-contents">
        <template v-for="(s, i) in workSlides" :key="'bg-' + s.id">
          <div v-if="s.marquee" :ref="(el) => (backgrounds[i] = el)" class="p-case-contents__background" aria-hidden="true" :data-background="s.id">
            <div class="p-case-contents__background-item u-en">
              <p><span>{{ s.marquee }}</span></p>
              <p><span>{{ s.marquee }}</span></p>
            </div>
          </div>
        </template>

        <div v-for="(s, i) in workSlides" :id="s.id" :key="s.id" :ref="(el) => (mains[i] = el)" class="p-case-contents__main" :data-list="s.id">
          <RouterLink v-if="s.to" :to="s.to" class="p-case-contents__main-item">
            <p class="title u-en"><span>{{ s.title }}</span></p>
            <div class="image"><SlideVisual :slide="s" /></div>
            <p class="text">{{ s.text }}</p>
            <div v-if="s.tags" class="tags">
              <p v-for="t in s.tags" :key="t" class="tag">{{ t }}</p>
            </div>
          </RouterLink>
          <div v-else class="p-case-contents__main-item p-case-contents__main-item--contact">
            <a :href="contact.mailto" class="title title--link u-en">
              <span class="inner">
                <span class="roll">
                  <span class="roll__text">{{ contact.title }}</span>
                  <span class="roll__text roll__text--clone" aria-hidden="true">{{ contact.title }}</span>
                </span>
                <span class="u-sr">(email)</span>
                <ArrowIcon />
              </span>
            </a>
            <p class="title-sub u-en">{{ contact.sub }}</p>
            <ContactLinks class="links" />
            <div class="image image--large"><SlideVisual :slide="s" /></div>
          </div>
        </div>

        <nav class="p-case-contents__nav" aria-label="Work list">
          <ul class="p-case-contents__nav-list">
            <li v-for="(s, i) in workSlides" :key="'nav-' + s.id" class="p-case-contents__nav-item">
              <button :ref="(el) => (navBtns[i] = el)" class="button u-en" type="button" :data-nav="s.id">
                <span class="label">{{ s.title }}</span>
                <span class="dot" aria-hidden="true"></span>
              </button>
            </li>
          </ul>
        </nav>
        <small class="copyright">{{ site.copyright }}</small>
        <div ref="stalkerEl" class="stalker stalker--detail u-en" data-stalker aria-hidden="true">View Detail <ArrowIcon color="#fff" /></div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.p-case-contents {
  width: 100%;
  height: 100vh;
  height: 100svh;
  overflow: clip;
  position: relative;
  opacity: 0;
  visibility: hidden;
}
.p-case-contents__main {
  width: 100%;
  height: 100vh;
  height: 100svh;
  display: flex;
  justify-content: center;
  flex-direction: column;
  align-items: center;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
}
.p-case-contents__main-item {
  display: flex;
  justify-content: center;
  flex-direction: column;
  align-items: center;
  position: relative;
  top: 30px;
}
.title {
  font-size: 64px;
  line-height: 1;
  margin-bottom: 6px;
  overflow: clip;
}
@media (max-width: 767px) and (max-height: 680px) {
  .title {
    font-size: 52px;
  }
}
@media (max-width: 430px) {
  .title {
    font-size: 50px;
  }
}
@media (max-width: 320px) {
  .title {
    font-size: 42px;
  }
}
.title > span {
  display: block;
  will-change: transform;
}
.title--link {
  line-height: 1.2;
}
.title--link .inner {
  display: flex;
  align-items: center;
  gap: 24px;
}
.title--link :deep(.arrow) {
  width: 40px;
  height: auto;
  position: relative;
  top: 5px;
}
.image {
  width: 280px;
  height: 280px;
  margin-bottom: 20px;
}
@media (max-width: 767px) {
  .image {
    width: 270px;
    height: 270px;
  }
}
@media (max-width: 767px) and (max-height: 680px) {
  .image {
    width: 200px;
    height: 200px;
  }
}
@media (max-width: 767px) and (max-height: 670px) {
  .image {
    width: 150px;
    height: 150px;
    margin-bottom: 4px;
  }
}
.image :deep(img),
.image :deep(video) {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.text {
  width: 400px;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.5;
}
@media (max-width: 767px) {
  .text {
    width: 342px;
    max-width: 100%;
  }
}
@media (max-width: 767px) and (max-height: 680px) {
  .text {
    max-width: 290px;
    font-size: 14px;
  }
}
@media (max-width: 430px) {
  .text {
    width: 280px;
    font-size: 13px;
  }
}
@media (max-width: 767px) and (max-height: 670px) {
  .text {
    max-width: 320px;
    width: 320px;
    font-size: 12px;
  }
}
.tags {
  width: 400px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}
@media (max-width: 767px) {
  .tags {
    width: 342px;
    max-width: 100%;
  }
}
@media (max-width: 767px) and (max-height: 680px) {
  .tags {
    max-width: 290px;
  }
  .tags .tag {
    font-size: 10px;
  }
}
@media (max-width: 430px) {
  .tags {
    width: 280px;
  }
  .tags .tag {
    font-size: 10px;
  }
}
@media (max-width: 767px) and (max-height: 670px) {
  .tags {
    max-width: 320px;
    width: 320px;
  }
}
.p-case-contents__main-item--contact .title-sub {
  font-size: 24px;
  line-height: 1.5;
  margin-bottom: 10px;
  text-align: center;
}
@media (max-width: 767px) {
  .p-case-contents__main-item--contact .title-sub {
    font-size: 18px;
  }
}
.p-case-contents__main-item--contact .links {
  margin-bottom: 18px;
}
.p-case-contents__main-item--contact .image--large {
  width: 311px;
  height: 371px;
  margin-bottom: 0;
}
@media (max-width: 767px) {
  .p-case-contents__main-item--contact .image--large {
    width: 280px;
    height: 300px;
  }
}
@media (max-width: 767px) and (max-height: 700px) {
  .p-case-contents__main-item--contact .image--large {
    width: 200px;
    height: 220px;
  }
}

.p-case-contents__background {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
  height: 100vh;
  height: 100svh;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
}
.p-case-contents__background-item {
  display: flex;
  gap: 20px;
  will-change: transform;
}
.p-case-contents__background-item p {
  font-size: 120px;
  color: var(--color-orange);
  line-height: 1.2;
  white-space: nowrap;
  overflow: clip;
}
.p-case-contents__background-item p span {
  display: block;
  will-change: transform;
}

.p-case-contents__nav {
  position: absolute;
  right: 40px;
  bottom: 24px;
  z-index: 2;
  transform: translateZ(0);
}
@media (max-width: 767px) {
  .p-case-contents__nav {
    right: 20px;
    bottom: 20px;
  }
}
.p-case-contents__nav-list {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}
.button {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  line-height: 1.2;
  color: var(--color-black);
  opacity: 0.35;
  cursor: pointer;
  transition: opacity 0.4s var(--custom-ease);
  will-change: opacity;
  transform: translateZ(0);
}
@media (max-width: 767px) {
  .button {
    font-size: 11px;
  }
  /* Thirteen entries do not fit beside the slide text on a phone: show the label of the current slide only. */
  .button .label {
    opacity: 0;
    transition: opacity 0.4s var(--custom-ease);
  }
  .button.is-current .label {
    opacity: 1;
  }
  .p-case-contents__nav-list {
    gap: 2px;
  }
}
@media (max-height: 640px) {
  .p-case-contents__nav-list {
    gap: 1px;
  }
  .button {
    font-size: 10px;
  }
}
.button .dot {
  width: 8px;
  height: 8px;
  background: var(--color-orange);
  border-radius: 50%;
  transition: transform 0.4s var(--custom-ease);
}
@media (hover: hover) {
  .button:hover {
    opacity: 1;
  }
}
.button.is-current {
  opacity: 1;
  pointer-events: none;
}
</style>
