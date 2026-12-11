<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { fontsReady } from '@/lib/env'
import { ScrollTrigger } from '@/lib/gsap'
import { enterTl, initMarquee, resetItem, slideItem } from '@/composables/useSlideshow'
import { createStalker } from '@/composables/useStalker'
import SlideVisual from '@/components/slides/SlideVisual.vue'
import ArrowIcon from '@/components/ArrowIcon.vue'

/** The "next" teaser at the bottom of every single page: one slide, revealed on scroll. */
const props = defineProps({ slide: { type: Object, required: true } })
const root = ref(null)
const main = ref(null)
const background = ref(null)
const stalkerEl = ref(null)
let item = null
let trigger = null
let stalker = null
let tl = null
let dead = false

const to = props.slide.to || '/work?slide=contact'

onMounted(async () => {
  item = slideItem(main.value, background.value)
  resetItem(item)
  stalker = createStalker(stalkerEl.value, [...root.value.querySelectorAll('a.p-single-next__main-item')])
  await fontsReady()
  if (dead) return
  initMarquee(item, false)
  trigger = ScrollTrigger.create({ trigger: root.value, start: 'top 95%', once: true, onEnter: () => (tl = enterTl(item)) })
})
onBeforeUnmount(() => {
  dead = true
  trigger?.kill()
  tl?.kill()
  item?.loop?.kill()
  stalker?.destroy()
})
</script>

<template>
  <div ref="root" class="p-single-next">
    <div v-if="slide.marquee" ref="background" class="p-single-next__background" aria-hidden="true">
      <div class="p-single-next__background-item u-en">
        <p><span>{{ slide.marquee }}</span></p>
        <p><span>{{ slide.marquee }}</span></p>
      </div>
    </div>
    <div ref="main" class="p-single-next__main">
      <RouterLink :to="to" class="p-single-next__main-item">
        <p class="title u-en"><span>{{ slide.title }}</span></p>
        <div class="image"><SlideVisual :slide="slide" /></div>
        <p class="text">{{ slide.text }}</p>
        <div v-if="slide.tags" class="tags">
          <p v-for="t in slide.tags" :key="t" class="tag">{{ t }}</p>
        </div>
      </RouterLink>
    </div>
    <div ref="stalkerEl" class="stalker stalker--detail u-en" data-stalker aria-hidden="true">View Detail <ArrowIcon color="#fff" /></div>
  </div>
</template>

<style scoped>
.p-single-next {
  width: 100%;
  height: 600px;
  overflow: clip;
  position: relative;
  margin-bottom: 225px;
}
@media (max-width: 767px) {
  .p-single-next {
    height: 500px;
    margin-bottom: 120px;
  }
}
.p-single-next__main {
  width: 100%;
  height: 600px;
  display: flex;
  justify-content: center;
  flex-direction: column;
  align-items: center;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
}
@media (max-width: 767px) {
  .p-single-next__main {
    height: 400px;
  }
}
.p-single-next__main-item {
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
@media (max-width: 430px) {
  .title {
    font-size: 50px;
  }
}
.title span {
  display: block;
  will-change: transform;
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
@media (max-width: 430px) {
  .text {
    width: 280px;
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
@media (max-width: 430px) {
  .tags {
    width: 280px;
  }
  .tags .tag {
    font-size: 10px;
  }
}
.p-single-next__background {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
  height: 600px;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
}
@media (max-width: 767px) {
  .p-single-next__background {
    height: 400px;
  }
}
.p-single-next__background-item {
  display: flex;
  gap: 20px;
  will-change: transform;
}
.p-single-next__background-item p {
  font-size: 120px;
  color: var(--color-orange);
  line-height: 1.2;
  white-space: nowrap;
  overflow: clip;
}
.p-single-next__background-item p span {
  display: block;
  will-change: transform;
}
</style>
