// Supabase의 세션 초기화가 끝날 때까지 getSession을 기다린다.
// resolveAdmin 은 서버 응답으로 관리자 여부를 판정한다. 없으면 관리자 경로는 닫는다.
export function createAuthGuard(auth, resolveAdmin) {
  return async (to) => {
    const records = to.matched || []
    const adminOnly = records.some((record) => record.meta?.requiresAdmin)
    if (!adminOnly && !records.some((record) => record.meta?.requiresAuth)) return true
    try {
      const { data, error } = await auth.getSession()
      if (!error && data?.session) {
        if (!adminOnly) return true
        if (resolveAdmin && (await resolveAdmin(data.session)) === true) return true
      }
    } catch {
      // 인증·권한 상태를 확인할 수 없을 때에도 보호 경로는 열지 않는다.
    }
    return to.name === 'Main' ? false : { name: 'Main' }
  }
}
