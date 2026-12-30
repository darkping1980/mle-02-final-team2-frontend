import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// 값이 없어도 첫 화면은 떠야 하므로 자리 표시 값으로 만들고, 로그인 UI 는 막는다.
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

// 공통 인스턴스는 여기서 하나만 만든다.
export const supabase = createClient(
  supabaseUrl || 'http://localhost:54321',
  supabaseAnonKey || 'not-configured',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce', // 주소창에 토큰이 남지 않는다.
    },
  },
)
