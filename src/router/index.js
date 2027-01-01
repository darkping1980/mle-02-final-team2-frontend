import { createRouter, createWebHistory } from 'vue-router'
import { getSession, onSessionChange } from '@/auth/tokenStore'
import { createAuthGuard } from './authGuard'
import { isAdmin } from '@/auth/member'
import requestClient from '@/composables/requestClient'
// 화면은 정적으로 가져온다. 현재 빌드의 난독화가 지연 로딩 파일을 누락시키는 문제가 있다.
import MainView from '../views/main/MainView.vue'
import AdminMembersView from '../views/admin/AdminMembersView.vue'
import AdminOtpView from '../views/admin/AdminOtpView.vue'

// 로그인이 필요한 화면은 meta: { requiresAuth: true } 를 지정한다.
const routes = [
  { path: '/', redirect: '/main' },
  { path: '/main', name: 'Main', component: MainView },
  {
    path: '/admin/members',
    name: 'AdminMembers',
    component: AdminMembersView,
    meta: { requiresAdmin: true, requiresOtp: true },
  },
  { path: '/admin/otp', name: 'AdminOtp', component: AdminOtpView, meta: { requiresAdmin: true } },
]

const router = createRouter({ history: createWebHistory(), routes })
// 관리자 여부는 저장된 값이 아니라 서버 응답으로 판정한다.
const resolveAdmin = async () => isAdmin(await requestClient.get('/api/auth/me'))
const resolveOtp = async () => (await requestClient.get('/api/admin/otp')).verified === true
router.beforeEach(createAuthGuard(getSession, resolveAdmin, resolveOtp))

// 보호 화면을 보는 중에 로그아웃되거나 토큰이 만료되면 메인으로 보낸다.
onSessionChange((session) => {
  const records = router.currentRoute.value.matched
  if (!session && records.some((r) => r.meta.requiresAuth || r.meta.requiresAdmin)) {
    router.replace({ name: 'Main' })
  }
})

export default router
