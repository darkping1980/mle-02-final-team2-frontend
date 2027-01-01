// 회원의 승인 상태와 권한 판정. 화면 안내용이며 실제 차단은 백엔드가 한다.

/**
 * 대기·거절 회원인지. 승인 상태를 주지 않는 이전 백엔드 응답은 막지 않는다.
 */
// App 이 안내 화면을 보일지 정할 때 쓴다.
export function isBlocked(member) {
  return member?.aprvStatusCd === 'PENDING' || member?.aprvStatusCd === 'REJECTED'
}

/** 승인된 회원인지 */
// MainView 가 질문 창을 열지 정할 때 쓴다.
export function isApproved(member) {
  return member?.aprvStatusCd === 'APPROVED'
}

/** 승인된 관리자인지 */
// 머리글의 '회원 관리' 링크와 관리자 화면 보호에 쓴다.
export function isAdmin(member) {
  return member?.roleCd === 'ADMIN' && member.aprvStatusCd === 'APPROVED'
}
