import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import './assets/main.css'

// 앱 시작점. Pinia 와 라우터를 붙인다.
const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
