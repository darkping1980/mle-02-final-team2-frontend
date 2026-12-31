import { ref } from 'vue'
import requestClient from '@/composables/requestClient'
import { clearSession, onSessionChange, saveSession } from '@/auth/tokenStore'

// 앱 전역에서 로그인 회원 상태를 공유한다.
const currentUser = ref(null)

onSessionChange((session) => {
  currentUser.value = session?.member ?? null
})

export function useAuth() {
  // Google ID 토큰을 백엔드에 보내 자체 토큰을 받는다. 실패하면 예외를 던진다.
  const login = async (idToken) => {
    clearSession()
    saveSession(await requestClient.post('/api/auth/google', { idToken }))
  }

  const logout = () => {
    // 다음 방문 때 Google 이 같은 계정을 자동 선택하지 않게 한다.
    window.google?.accounts?.id?.disableAutoSelect()
    clearSession()
  }

  return { currentUser, login, logout }
}
