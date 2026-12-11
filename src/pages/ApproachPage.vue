<script setup>
import { approachSteps } from '@/data/profile'
import { approach } from '@/data/site'
import SingleLayout from '@/components/single/SingleLayout.vue'
import BodyGroup from '@/components/single/BodyGroup.vue'
import ApproachRing from '@/components/slides/ApproachRing.vue'
</script>

<template>
  <SingleLayout :title="approach.headline" slide-id="approach">
    <template #meta>
      <div class="category">
        <p v-for="s in approachSteps" :key="s.id" class="category__label">{{ s.label }}</p>
      </div>
    </template>

    <BodyGroup title="Why">
      <p>{{ approach.intro }}</p>
      <div class="ring-wrap" aria-hidden="true"><ApproachRing /></div>
      <small class="caption">The loop every project runs through, from idea to production and back to the next idea.</small>
    </BodyGroup>

    <BodyGroup v-for="(s, i) in approachSteps" :key="s.id" :title="`0${i + 1} ${s.label}`">
      <p>{{ s.body }}</p>
    </BodyGroup>
  </SingleLayout>
</template>

<style scoped>
.ring-wrap {
  width: 280px;
  height: 280px;
  margin: 8px auto 16px;
}
</style>
