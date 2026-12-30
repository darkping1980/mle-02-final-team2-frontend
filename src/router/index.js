import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from '@/supabase'
import { createAuthGuard } from './authGuard'
// 화면은 정적으로 가져온다. 현재 빌드의 난독화가 지연 로딩 파일을 누락시키는 문제가 있다.
import MainView from '../views/main/MainView.vue'
import AuthCallbackView from '../views/auth/AuthCallbackView.vue'

// 로그인이 필요한 화면은 meta: { requiresAuth: true } 를 지정한다.
const routes = [
  { path: '/', redirect: '/main' },
  { path: '/main', name: 'Main', component: MainView },
  { path: '/auth/callback', name: 'AuthCallback', component: AuthCallbackView },
]

const router = createRouter({ history: createWebHistory(), routes })
// PKCE 콜백 파라미터는 Supabase 의 세션 초기화가 처리한다.
router.beforeEach(createAuthGuard(supabase.auth))

export default router
