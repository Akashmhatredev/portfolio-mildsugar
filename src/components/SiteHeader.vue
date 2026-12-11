<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { site, menu } from '@/data/site'
import { createMenu } from '@/composables/useMenu'

defineProps({ light: { type: Boolean, default: false } })

const route = useRoute()
const btn = ref(null)
const panel = ref(null)
const nav = ref(null)
let ctrl = null

const isCurrent = (item) => !item.to.includes('?') && item.to === route.path

onMounted(() => {
  ctrl = createMenu({ button: btn.value, panel: panel.value, nav: nav.value })
})
watch(() => route.fullPath, () => ctrl?.hide())
onBeforeUnmount(() => ctrl?.destroy())
</script>

<template>
  <header class="l-header">
    <div class="l-header__inner">
      <div class="l-header__texts" :class="{ 'is-light': light }">
        <RouterLink to="/" class="l-header__logo u-en">{{ site.logo }}</RouterLink>
        <p class="l-header__text u-en">
          <template v-for="(line, i) in site.headerLines" :key="line">{{ line }}<br v-if="i < site.headerLines.length - 1" /></template>
        </p>
      </div>
      <button ref="btn" class="l-header__menu-button" type="button" aria-label="Open menu" aria-controls="header-menu" aria-expanded="false">
        <span class="dot" aria-hidden="true"></span>
        <span class="dot" aria-hidden="true"></span>
        <span class="dot" aria-hidden="true"></span>
      </button>
      <div id="header-menu" ref="panel" class="l-header__menu" inert>
        <nav ref="nav" class="l-header__menu-nav u-en" aria-label="Main menu">
          <ul v-for="(group, gi) in menu" :key="gi" class="menu__ul" :class="{ 'menu__ul--sub': group.title }">
            <li v-if="group.title" class="menu__li-title">{{ group.title }}</li>
            <li v-for="item in group.items" :key="item.to" class="menu__li">
              <RouterLink :to="item.to" :aria-current="isCurrent(item) ? 'page' : null">{{ item.label }}</RouterLink>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </header>
</template>

<style scoped>
.l-header {
  position: fixed;
  top: 24px;
  left: 0;
  width: 100%;
  z-index: 100;
  pointer-events: none;
}
@media (max-width: 767px) {
  .l-header {
    top: 14px;
  }
}
.l-header__inner {
  display: flex;
  justify-content: space-between;
  padding-inline: 40px;
}
@media (max-width: 767px) {
  .l-header__inner {
    padding-inline: 16px;
  }
}
.l-header__texts {
  display: flex;
  flex-direction: column;
  gap: 16px;
  pointer-events: auto;
  color: var(--color-black);
  transition: color 0.4s ease;
}
.l-header__texts.is-light {
  color: var(--color-white);
}
.l-header__logo {
  font-size: 24px;
  line-height: 1;
  transition: opacity 0.4s ease;
}
@media (hover: hover) {
  .l-header__logo:hover {
    opacity: 0.5;
  }
}
.l-header__text {
  font-size: 12px;
  line-height: 1.2;
}
.l-header__menu-button {
  --dot-size: 6px;
  --dot-offset: 10px;
  --dot-cross-width: 24px;
  --dot-cross-height: 3px;
  width: 56px;
  height: 56px;
  border-radius: 100vmax;
  background: var(--color-orange);
  pointer-events: auto;
  position: relative;
  z-index: 1;
  flex-shrink: 0;
}
.l-header__menu-button .dot {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: var(--dot-size);
  height: var(--dot-size);
  background: #fff;
  border-radius: 100vmax;
}
.l-header__menu-button .dot:nth-child(1) {
  margin-top: calc(var(--dot-offset) * -1);
}
.l-header__menu-button .dot:nth-child(3) {
  margin-top: var(--dot-offset);
}
.l-header__menu {
  --menu-width: 212px;
  --menu-height: 398px;
  --menu-closed-size: 56px;
  position: absolute;
  top: 0;
  right: 40px;
  width: var(--menu-closed-size);
  height: var(--menu-closed-size);
  overflow: hidden;
  background: var(--color-orange);
  border-radius: 28px;
  pointer-events: none;
}
@media (max-width: 767px) {
  .l-header__menu {
    right: 16px;
  }
}
.l-header__menu-nav {
  position: absolute;
  top: 40px;
  left: 40px;
  white-space: nowrap;
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.menu__ul {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.menu__ul--sub .menu__li {
  padding-left: 10px;
}
.menu__li {
  font-size: 16px;
  color: #fff;
  line-height: 1.2;
  opacity: 0;
  visibility: hidden;
}
.menu__li a {
  display: inline-block;
  transition: opacity 0.4s ease;
}
@media (hover: hover) {
  .menu__li a:hover {
    opacity: 0.5;
  }
}
.menu__li a[aria-current='page'] {
  opacity: 0.5;
  pointer-events: none;
}
.menu__li-title {
  font-size: 12px;
  color: #ffffff80;
  opacity: 0;
  visibility: hidden;
}
@media (max-height: 640px) {
  .menu__ul {
    gap: 10px;
  }
  .l-header__menu-nav {
    gap: 16px;
  }
}
</style>
