// 로그인 상태와 로그인·로그아웃. 머리글, 첫 화면, 관리자 화면이 가져다 쓴다.
import { ref } from 'vue'
import { getMe, loginWithGoogle } from '@/api/auth'
import {
  clearSession,
  getSession,
  onSessionChange,
  saveSession,
  updateMember,
} from '@/auth/tokenStore'

// 앱 전역에서 로그인 회원 상태를 공유한다.
// currentUser: 로그인한 회원, 없으면 null
const currentUser = ref(null)

// 저장된 로그인이 바뀔 때마다(로그인, 로그아웃, 만료) currentUser 를 맞춘다.
onSessionChange((session) => {
  currentUser.value = session?.member ?? null
})

/** currentUser(로그인 회원, 없으면 null)와 로그인·로그아웃·승인 상태 갱신 함수를 돌려준다. */
export function useAuth() {
  // Google ID 토큰을 백엔드에 보내 자체 토큰을 받는다. 실패하면 예외를 던진다.
  const login = async (idToken) => {
    clearSession()
    saveSession(await loginWithGoogle(idToken))
  }

  // 승인 상태와 권한을 서버에서 다시 읽는다.
  const refreshMember = async () => {
    const session = getSession()
    if (!session) return
    updateMember(session.accessToken, await getMe())
  }

  // '로그아웃' 버튼을 누르면 실행된다.
  const logout = () => {
    // 다음 방문 때 Google 이 같은 계정을 자동 선택하지 않게 한다.
    window.google?.accounts?.id?.disableAutoSelect()
    clearSession()
  }

  return { currentUser, login, logout, refreshMember }
}
