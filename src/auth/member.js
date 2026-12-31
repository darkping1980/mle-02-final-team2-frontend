// 회원의 승인 상태와 권한 판정. 화면 안내용이며 실제 차단은 백엔드가 한다.

/**
 * 대기·거절 회원인지. 승인 상태를 주지 않는 이전 백엔드 응답은 막지 않는다.
 */
export function isBlocked(member) {
  return member?.aprvStatusCd === 'PENDING' || member?.aprvStatusCd === 'REJECTED'
}

export function isApproved(member) {
  return member?.aprvStatusCd === 'APPROVED'
}

export function isAdmin(member) {
  return member?.roleCd === 'ADMIN' && member.aprvStatusCd === 'APPROVED'
}
