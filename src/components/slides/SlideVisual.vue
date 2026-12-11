<script setup>
import ProjectTile from './ProjectTile.vue'
import MiniCharacter from './MiniCharacter.vue'
import ApproachRing from './ApproachRing.vue'
import StackCluster from './StackCluster.vue'

const tints = ['#ffd9a0', '#cfe9ec', '#ffe0cc', '#dfe9d2', '#ffd9a0', '#e8dff5', '#ffe9b8', '#d4ecf0', '#ffd9a0']
defineProps({ slide: { type: Object, required: true } })
</script>

<template>
  <MiniCharacter v-if="slide.kind === 'about'" pose="wink" />
  <ApproachRing v-else-if="slide.kind === 'approach'" />
  <StackCluster v-else-if="slide.kind === 'stack'" />
  <MiniCharacter v-else-if="slide.kind === 'contact'" pose="wave" />
  <ProjectTile v-else :id="slide.id" :name="slide.project?.name" :tint="tints[(slide.index - 1) % tints.length]" />
</template>
