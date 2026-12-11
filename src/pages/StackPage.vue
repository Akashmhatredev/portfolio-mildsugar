<script setup>
import { skills } from '@/data/profile'
import { stack } from '@/data/site'
import SingleLayout from '@/components/single/SingleLayout.vue'
import BodyGroup from '@/components/single/BodyGroup.vue'
import StackGroup from '@/components/single/StackGroup.vue'
</script>

<template>
  <SingleLayout :title="stack.headline" slide-id="stack">
    <template #meta>
      <div class="category">
        <p v-for="s in skills" :key="s.group" class="category__label">{{ s.group }}</p>
      </div>
      <div class="scope">
        <p class="scope__title">How to read this</p>
        <p class="scope__text">{{ stack.intro }}</p>
      </div>
    </template>

    <BodyGroup v-for="s in skills" :key="s.group" :title="s.group">
      <StackGroup :items="s.items" />
    </BodyGroup>
  </SingleLayout>
</template>
