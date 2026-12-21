import { createApp } from 'vue'
import { createPinia } from 'pinia'

import '@fontsource-variable/manrope/wght.css'
import 'primeicons/primeicons.css'
import './assets/styles/main.css'

import App from './App.vue'
import { createAppRouter } from './router'
import { installPrimeVue } from './plugins/primevue'
import { installOverlayAlign } from './plugins/overlayAlign'
import { initTheme } from './composables/useTheme'
import { setupHttpSession } from './services/setupSession'

initTheme()

const app = createApp(App)
const pinia = createPinia()
const router = createAppRouter()

app.use(pinia)
installPrimeVue(app)
installOverlayAlign()
setupHttpSession(router)
app.use(router)

// O guard aguarda o bootstrap da sessão (refresh via cookie) antes da primeira navegação.
router.isReady().finally(() => {
  app.mount('#app')
})
