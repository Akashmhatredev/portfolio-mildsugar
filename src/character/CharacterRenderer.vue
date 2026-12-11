<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { character, resolveCharacterMode } from '@/data/character'
import { createVideoDriver } from './videoCharacter'
import { createFlatDriver, loadCutout } from './imageCutout'
import VectorCharacter from './VectorCharacter.vue'
import SleepIcon from './SleepIcon.vue'

/**
 * Picks the configured character pipeline (video clips, GLB, the picture
 * relief or the vector stand-in) and exposes one interface to the page:
 * `el`, `hitTest`, `click`.
 */
const props = defineProps({
  night: { type: Boolean, default: false },
  label: { type: String, default: '' },
})
const emit = defineEmits(['half', 'ready', 'error'])

const mode = resolveCharacterMode()
const canvas = ref(null)
const vec = ref(null)
const sleep = ref(null)
let driver = null
let dead = false

// The GLB and picture drivers are imported on demand, so three.js is only
// downloaded by the pipeline that needs it.
async function createGlbDriver(opts) {
  const { createGlbDriver: create } = await import('./glbCharacter')
  return create({ ...opts, config: character.glb })
}

// The picture pipeline renders a relief with three.js. Without WebGL 2, or if
// that chunk cannot be fetched, the same picture is drawn flat.
async function createImageDriver(opts) {
  const cutout = await loadCutout(character.image.src)
  const imageOpts = { ...opts, cutout, config: character.image }
  try {
    const three = await import('./imageCharacter')
    if (!three.webglAvailable()) throw new Error('WebGL 2 is not available')
    return three.createImageDriver(imageOpts)
  } catch (err) {
    console.warn('[character] drawing the flat picture instead of the relief:', err)
    return createFlatDriver(imageOpts)
  }
}

function createDriver(opts) {
  if (mode === 'video') return createVideoDriver({ ...opts, config: character.video })
  if (mode === 'glb') return createGlbDriver(opts)
  return createImageDriver(opts)
}

onMounted(async () => {
  if (mode === 'vector') return
  try {
    driver = await createDriver({ canvas: canvas.value, night: props.night, onClickHalf: () => emit('half') })
    if (dead) return driver.destroy()
    driver.ready.then(() => emit('ready'))
  } catch (err) {
    console.error('[character] failed to start the', mode, 'driver', err)
    emit('error', err)
    emit('ready')
  }
})
onBeforeUnmount(() => {
  dead = true
  driver?.destroy()
})

defineExpose({
  mode,
  get el() {
    return mode === 'vector' ? vec.value?.el : canvas.value
  },
  get sleepEl() {
    return sleep.value
  },
  hitTest: (x, y) => (mode === 'vector' ? vec.value?.hitTest(x, y) : driver?.hitTest(x, y)) || false,
  click: () => (mode === 'vector' ? vec.value?.click() : driver?.click()),
})
</script>

<template>
  <VectorCharacter v-if="mode === 'vector'" ref="vec" :night="night" :label="label" @half="emit('half')" @ready="emit('ready')" />
  <template v-else>
    <canvas ref="canvas" class="char-canvas" data-character-canvas role="button" tabindex="0" :aria-label="label"></canvas>
    <div v-if="night" ref="sleep" class="sleep" :class="`sleep--${mode}`" aria-hidden="true"><SleepIcon /></div>
  </template>
</template>

<style scoped>
.char-canvas {
  position: absolute;
  top: 50%;
  left: 50%;
  display: block;
  width: var(--character-size);
  height: var(--character-size);
  transform: translate(-50%, -48%);
}
.sleep {
  position: absolute;
  top: 50%;
  left: 50%;
  width: var(--character-size);
  height: var(--character-size);
  transform: translate(-50%, -48%);
  pointer-events: none;
}
.sleep :deep(.zzz) {
  position: absolute;
  top: 12.44%;
  right: 4.44%;
  width: 38.89%;
  height: auto;
}
/* the standing figure is narrower: keep the Zs beside its head */
.sleep--image :deep(.zzz) {
  top: 2%;
  right: 17%;
  width: 22%;
}
</style>
