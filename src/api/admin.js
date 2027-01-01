// 관리자 화면이 부르는 API. 서버 주소는 api 폴더에만 둔다.
import requestClient from '@/api/requestClient'

/** 전체 회원 목록 */
export const getMembers = () => requestClient.get('/api/admin/members')

/** 회원 승인·거절. action 은 'approve' 또는 'reject' */
export const changeMember = (id, action) =>
  requestClient.post(`/api/admin/members/${encodeURIComponent(id)}/${action}`)

/** OTP 등록·확인 상태 {registered, verified} */
export const getOtpStatus = () => requestClient.get('/api/admin/otp')

/** OTP 등록 시작. QR 주소와 비밀키를 돌려준다. */
export const setupOtp = () => requestClient.post('/api/admin/otp/setup')

/** OTP 코드 제출. action 은 'confirm'(등록) 또는 'verify'(확인) */
export const submitOtp = (action, code) => requestClient.post(`/api/admin/otp/${action}`, { code })
