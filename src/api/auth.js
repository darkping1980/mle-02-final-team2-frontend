// 로그인과 내 정보 API.
import requestClient from '@/api/requestClient'

/** Google ID 토큰을 보내 자체 토큰을 받는다. */
export const loginWithGoogle = (idToken) => requestClient.post('/api/auth/google', { idToken })

/** 지금 로그인한 회원의 정보 */
export const getMe = () => requestClient.get('/api/auth/me')
