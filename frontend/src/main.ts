import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { setupHttp } from './lib/setupHttp'
import "vue-sonner/style.css";

setupHttp({
  onUnauthorized: async () => {
    if (router.currentRoute.value.name !== 'auth.login') {
      const { useAuthStore } = await import('./stores/auth')
      const auth = useAuthStore()
      auth.user = null
      router.push({ name: 'auth.login', query: { redirect: router.currentRoute.value.fullPath } })
    }
  },
})

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
