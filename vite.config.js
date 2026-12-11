import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    target: 'es2020',
    // three.js is only fetched by the character drivers that render with it (the
    // picture relief and the GLB model), through dynamic imports. The glTF loaders
    // sit in their own chunk so the picture relief does not download them.
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/gsap')) return 'gsap'
          if (id.includes('node_modules/three/examples')) return 'three-loaders'
          if (id.includes('node_modules/three')) return 'three'
        },
      },
    },
  },
})
