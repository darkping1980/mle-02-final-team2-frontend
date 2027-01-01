// 회원 관리 화면의 표시 규칙. node 테스트에서 쓰도록 화면과 분리한다.

// 상태 필터 버튼과 빈 목록 문구. value '' 는 전체
export const FILTERS = [
  { value: 'PENDING', label: '대기', empty: '승인을 기다리는 회원이 없습니다.' },
  { value: 'APPROVED', label: '승인', empty: '승인한 회원이 없습니다.' },
  { value: 'REJECTED', label: '거절', empty: '거절한 회원이 없습니다.' },
  { value: '', label: '전체', empty: '가입한 회원이 없습니다.' },
]

// 승인 상태 코드의 한글 이름. 모르는 값은 그대로 둔다.
export const statusLabel = (status) => {
  const found = FILTERS.find((filter) => filter.value && filter.value === status)
  return found?.label ?? status
}

// status 가 비면 전체, 아니면 그 상태의 회원만
export const filterMembers = (members, status) =>
  status ? members.filter((member) => member.aprvStatusCd === status) : members

/** 지금 할 수 있는 처리. 관리자 계정은 서버 설정이 기준이라 화면에서 바꾸지 않는다. */
// 회원 표의 각 줄에 어떤 버튼을 보일지 정한다.
export function actionsFor(member) {
  if (member.roleCd === 'ADMIN') return []
  return [
    { action: 'approve', label: '승인', to: 'APPROVED' },
    { action: 'reject', label: '거절', to: 'REJECTED' },
  ].filter((item) => item.to !== member.aprvStatusCd)
}
