<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { projects } from '@/data/projects'
import { shots, mobileShots } from '@/data/shots'
import SingleLayout from '@/components/single/SingleLayout.vue'
import BodyGroup from '@/components/single/BodyGroup.vue'

const route = useRoute()
const p = computed(() => projects.find((x) => x.id === route.params.id))
const statusLabel = { live: 'Live', source: 'Source available', 'in progress': 'In progress' }
const images = computed(() => (shots[p.value.id] || []).map((s) => '/' + s))
const mobileShot = computed(() => (mobileShots[p.value.id] ? '/' + mobileShots[p.value.id] : ''))
const shot = (i) => images.value[i] || ''
const rest = computed(() => images.value.slice(3))
</script>

<template>
  <SingleLayout v-if="p" :title="`${p.name}: ${p.tagline}`" :slide-id="p.id">
    <template #meta>
      <div class="category">
        <p class="category__label">{{ p.category }}</p>
        <p class="category__label">{{ statusLabel[p.status] }}</p>
        <p class="category__label">{{ p.year }}</p>
        <a v-if="p.live" class="category__label category__label--link" :href="p.live" target="_blank" rel="noopener">Open live site<span class="u-sr"> (opens in a new tab)</span> ↗</a>
        <a v-if="p.github" class="category__label category__label--link" :href="p.github" target="_blank" rel="noopener">Source on GitHub<span class="u-sr"> (opens in a new tab)</span> ↗</a>
      </div>
      <div class="scope">
        <p class="scope__title">Stack</p>
        <p class="scope__text">{{ p.stack.join(' · ') }}</p>
      </div>
    </template>

    <BodyGroup title="Overview">
      <p>{{ p.overview }}</p>
      <div v-if="shot(0)" class="image"><img :src="shot(0)" width="1440" height="900" :alt="`${p.name}, screenshot 1`" decoding="async" /></div>
      <small v-if="p.shotsHint" class="caption">{{ p.shotsHint }}</small>
    </BodyGroup>

    <BodyGroup title="Problem">
      <p>{{ p.problem }}</p>
    </BodyGroup>

    <BodyGroup title="Solution">
      <p>{{ p.solution }}</p>
      <div v-if="shot(1)" class="image"><img :src="shot(1)" width="1440" height="900" :alt="`${p.name}, screenshot 2`" loading="lazy" decoding="async" /></div>
    </BodyGroup>

    <BodyGroup title="Architecture">
      <p>{{ p.architecture }}</p>
      <div v-if="shot(2)" class="image"><img :src="shot(2)" width="1440" height="900" :alt="`${p.name}, screenshot 3`" loading="lazy" decoding="async" /></div>
    </BodyGroup>

    <BodyGroup title="Technical stack">
      <ul class="chips">
        <li v-for="s in p.stack" :key="s" class="tag">{{ s }}</li>
      </ul>
    </BodyGroup>

    <BodyGroup title="Features">
      <ul class="list">
        <li v-for="f in p.features" :key="f">{{ f }}</li>
      </ul>
    </BodyGroup>

    <BodyGroup title="Engineering challenges">
      <ul class="list">
        <li v-for="c in p.challenges" :key="c">{{ c }}</li>
      </ul>
    </BodyGroup>

    <BodyGroup v-if="p.decisions?.length" title="Decisions">
      <ul class="list">
        <li v-for="d in p.decisions" :key="d">{{ d }}</li>
      </ul>
    </BodyGroup>

    <BodyGroup v-if="p.numbers?.length" title="By the numbers">
      <dl class="numbers">
        <div v-for="n in p.numbers" :key="n.label">
          <dt>{{ n.value }}</dt>
          <dd>{{ n.label }}</dd>
        </div>
      </dl>
    </BodyGroup>

    <BodyGroup v-if="rest.length || mobileShot" title="More screens">
      <div v-for="(s, i) in rest" :key="s" class="image"><img :src="s" width="1440" height="900" :alt="`${p.name}, screenshot ${i + 4}`" loading="lazy" decoding="async" /></div>
      <div v-if="mobileShot" class="image image--narrow"><img :src="mobileShot" width="390" height="844" :alt="`${p.name} on a phone`" loading="lazy" decoding="async" /></div>
    </BodyGroup>

    <BodyGroup title="Links">
      <ul class="chips">
        <li v-if="p.live"><a class="tag" :href="p.live" target="_blank" rel="noopener">Live demo ↗<span class="u-sr"> (opens in a new tab)</span></a></li>
        <li v-if="p.github"><a class="tag" :href="p.github" target="_blank" rel="noopener">GitHub ↗<span class="u-sr"> (opens in a new tab)</span></a></li>
      </ul>
    </BodyGroup>
  </SingleLayout>
</template>
