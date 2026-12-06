import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { setupHttp } from './lib/setupHttp'
import "vue-sonner/style.css";

setupHttp({
  onUnauthorized: () => {
    if (router.currentRoute.value.name !== 'auth.login') {
      router.push({ name: 'auth.login' })
      // TODO: reset auth store
    }
  },
})

const app = createApp(App)

app.use(router)

app.mount('#app')
