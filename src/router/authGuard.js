// getSession 은 만료되지 않은 로그인 정보를 반환한다 (tokenStore).
// resolveAdmin 은 서버 응답으로 관리자 여부를 판정한다. 없으면 관리자 경로는 닫는다.
// resolveOtp 는 meta.requiresOtp 화면에서 OTP 확인 여부를 판정한다. 확인 전이면 OTP 화면으로 보낸다.
// 화면 보호는 안내용이다. 데이터 접근은 백엔드가 토큰으로 막는다.
/** 라우터 이동 전 검사를 만든다. 열 수 있으면 true, 아니면 이동할 곳(또는 false)을 돌려준다. */
// 주소가 바뀔 때마다 실행된다.
export function createAuthGuard(getSession, resolveAdmin, resolveOtp) {
  return async (to) => {
    const records = to.matched || []
    // 이동할 경로 중 하나라도 meta 에 그 표시가 있는가
    const needs = (flag) => records.some((record) => record.meta?.[flag])
    const adminOnly = needs('requiresAdmin')
    if (!adminOnly && !needs('requiresAuth')) return true
    try {
      const session = getSession()
      if (session) {
        if (!adminOnly) return true
        if (resolveAdmin && (await resolveAdmin(session)) === true) {
          if (!needs('requiresOtp')) return true
          const verified = await resolveOtp?.()
          return verified === true ? true : { name: 'AdminOtp' }
        }
      }
    } catch {
      // 인증·권한 상태를 확인할 수 없을 때에도 보호 경로는 열지 않는다.
    }
    return to.name === 'Main' ? false : { name: 'Main' }
  }
}
