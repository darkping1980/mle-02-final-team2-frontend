// 앱이 처음 열릴 때 한 번 실행된다. 공통 CSS 는 여기에서만 가져온다.
import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import './assets/styles/tokens.css'
import './assets/styles/base.css'
import './assets/styles/button.css'
import './assets/styles/utility.css'

// 앱 시작점. Pinia 와 라우터를 붙인다.
const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
