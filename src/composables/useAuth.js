import { ref } from 'vue'
import requestClient from '@/composables/requestClient'
import {
  clearSession,
  getSession,
  onSessionChange,
  saveSession,
  updateMember,
} from '@/auth/tokenStore'

// 앱 전역에서 로그인 회원 상태를 공유한다.
const currentUser = ref(null)

onSessionChange((session) => {
  currentUser.value = session?.member ?? null
})

/** currentUser(로그인 회원, 없으면 null)와 로그인·로그아웃·승인 상태 갱신 함수를 돌려준다. */
export function useAuth() {
  // Google ID 토큰을 백엔드에 보내 자체 토큰을 받는다. 실패하면 예외를 던진다.
  const login = async (idToken) => {
    clearSession()
    saveSession(await requestClient.post('/api/auth/google', { idToken }))
  }

  // 승인 상태와 권한을 서버에서 다시 읽는다.
  const refreshMember = async () => {
    const session = getSession()
    if (!session) return
    updateMember(session.accessToken, await requestClient.get('/api/auth/me'))
  }

  const logout = () => {
    // 다음 방문 때 Google 이 같은 계정을 자동 선택하지 않게 한다.
    window.google?.accounts?.id?.disableAutoSelect()
    clearSession()
  }

  return { currentUser, login, logout, refreshMember }
}
