<script setup>
import { ref } from 'vue'
import { contact } from '@/data/site'

/** The contact pills: GitHub, LinkedIn, resume and a copy-email button. */
const copied = ref(false)
let timer = null
async function copy() {
  try {
    await navigator.clipboard.writeText(contact.email)
  } catch {
    // Clipboard blocked: fall back to selecting the address in a prompt-free way.
    const ta = document.createElement('textarea')
    ta.value = contact.email
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = false), 1600)
}
</script>

<template>
  <div class="contact-links">
    <ul class="contact-links__list" aria-label="Contact links">
      <li v-for="l in contact.links" :key="l.label">
        <a class="tag tag--link" :href="l.href" :target="l.external ? '_blank' : undefined" :rel="l.external ? 'noopener' : undefined" :download="l.download || undefined">
          {{ l.label }}<span v-if="l.external" class="u-sr"> (opens in a new tab)</span><span v-else-if="l.download" class="u-sr"> (PDF download)</span>
        </a>
      </li>
      <li>
        <button class="tag tag--link" type="button" @click="copy">{{ copied ? contact.copied : contact.copy }}</button>
      </li>
    </ul>
    <p class="contact-links__meta"><span class="u-sr">Email: </span>{{ contact.email }} · {{ contact.location }}</p>
    <span class="u-sr" role="status" aria-live="polite">{{ copied ? 'Email address copied' : '' }}</span>
  </div>
</template>

<style scoped>
.contact-links {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.contact-links__list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.tag--link {
  display: inline-block;
  transition: opacity 0.3s var(--custom-ease), transform 0.3s var(--custom-ease);
}
@media (hover: hover) {
  .tag--link:hover {
    opacity: 0.85;
    transform: translateY(-2px);
  }
}
.contact-links__meta {
  font-size: 12px;
  line-height: 1.5;
  opacity: 0.7;
}
</style>
