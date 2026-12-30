import { ref } from 'vue'
import { supabase } from '@/supabase'

// 앱 전역에서 로그인 사용자 상태를 공유한다.
const currentUser = ref(null)

// 로그인·로그아웃·세션 만료를 실시간으로 반영한다.
supabase.auth.onAuthStateChange((event, session) => {
  currentUser.value = session?.user ?? null
})

export function useAuth() {
  const loginWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/main` },
    })
    if (error) console.error('로그인 오류:', error.message)
  }

  const logout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) console.error('로그아웃 오류:', error.message)
    else currentUser.value = null
  }

  return { currentUser, loginWithGoogle, logout }
}
