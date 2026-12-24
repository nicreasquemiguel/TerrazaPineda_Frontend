import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'
import 'primeicons/primeicons.css'
import '@fortawesome/fontawesome-free/css/all.min.css'
import App from './App.vue'
import router from './router'
import '@fontsource-variable/bricolage-grotesque'
import './style.css'
import VCalendar from 'v-calendar'
import Toast, { POSITION } from 'vue-toastification'
import 'vue-toastification/dist/index.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(VueQueryPlugin)
app.use(PrimeVue, { unstyled: true, pt: Aura })
app.use(VCalendar, {})
app.use(Toast, { position: POSITION.TOP_RIGHT, timeout: 3500 })

// Only autofocus on non-touch devices to prevent keyboard pop-up on mobile
app.directive('focus-desktop', {
  mounted(el) {
    if (!window.matchMedia('(hover: none)').matches) {
      el.focus()
    }
  }
})

app.mount('#app')