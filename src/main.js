import { createApp } from 'vue'
import '@fontsource/righteous/latin-400.css'
import '@fontsource/line-seed-jp/latin-400.css'
import '@fontsource/line-seed-jp/latin-700.css'
import '@fontsource/caveat/latin-700.css'
import './styles/reset.css'
import './styles/global.css'
import App from './App.vue'
import { router } from './router'

createApp(App).use(router).mount('#app')
