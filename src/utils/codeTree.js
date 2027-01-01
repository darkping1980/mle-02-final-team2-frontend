// 번호 고르기 트리의 판단(경로, 검색, 선택 완료)을 화면과 떼어 둔 순수 함수.
// 노드: { key, code(표시용), label, pick(고를 수 있는 번호, 없으면 ''), hints, children }

/** 품목번호 숫자를 0000.00-0000 꼴로 바꾼다. 아직 정해지지 않은 자리는 □ 로 채운다. */
// 트리, 검토 카드, 근거 표에서 번호를 보일 때 쓴다.
export function formatCode(code) {
  const digits = String(code ?? '').replace(/\D/g, '')
  if (digits.length < 4) return digits
  const full = digits.padEnd(10, '□')
  return `${full.slice(0, 4)}.${full.slice(4, 6)}-${full.slice(6, 10)}`
}

/** 맨 위부터 pick 노드까지의 노드 배열. 없으면 빈 배열. */
// '고른 번호' 줄과 검토 카드의 분류 경로에 쓴다.
export function findPath(nodes, pick) {
  for (const node of nodes ?? []) {
    if (pick && node.pick === pick) return [node]
    const below = findPath(node.children, pick)
    if (below.length) return [node, ...below]
  }
  return []
}

/** 노드 아래에서 고를 수 있는 번호의 수. 고를 수 있는 노드 안쪽은 세지 않는다. */
// '하위 N개 보기' 버튼의 N 이다.
export function countPicks(node) {
  let count = 0
  for (const child of node.children) {
    count += child.pick ? 1 : countPicks(child)
  }
  return count
}

/** 처음에 펼쳐 둘 노드: 류(최상위) 전부와, 이미 고른 번호까지의 길. */
export function initialOpen(nodes, pick) {
  const keys = new Set(nodes.map((node) => node.key))
  for (const node of findPath(nodes, pick).slice(0, -1)) keys.add(node.key)
  return keys
}

/**
 * 품명이나 번호로 찾는다. 검색어가 없으면 null.
 *
 * @returns {{visible: Set<string>, open: Set<string>} | null} 보일 노드와 펼칠 노드
 */
export function searchTree(nodes, query) {
  const word = query.trim().toLowerCase()
  if (!word) return null
  const digits = /^[\d.\- ]+$/.test(word) ? word.replace(/\D/g, '') : ''
  const visible = new Set()
  const open = new Set()
  const matches = (node) =>
    node.label.toLowerCase().includes(word) ||
    (digits !== '' && node.code.replace(/\D/g, '').startsWith(digits))

  // 맞는 노드는 그 아래를 모두 보이고, 아래에 맞는 것이 있는 노드는 펼친다.
  const visit = (node, shown) => {
    const hit = shown || matches(node)
    let below = false
    for (const child of node.children) below = visit(child, hit) || below
    if (hit || below) visible.add(node.key)
    if (below && !hit) open.add(node.key)
    return hit || below
  }
  nodes.forEach((node) => visit(node, false))
  return { visible, open }
}

/** 고를 번호가 있는 물품을 모두 골랐는지. 하나도 고를 것이 없으면 false. */
// '이 번호로 정리하기' 버튼을 켤지 정한다.
export function isSelectionComplete(items, selected) {
  // 노드 자신이나 그 아래에 고를 번호가 있는가
  const hasPick = (node) => countPicks(node) > 0 || node.pick
  const pickable = items.filter((item) => item.nodes.some(hasPick))
  return pickable.length > 0 && pickable.every((item) => Boolean(selected[item.id]))
}
