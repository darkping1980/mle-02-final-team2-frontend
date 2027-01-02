// 게시판의 평평한 목록을 화면에 그릴 모양으로 바꾼다.

/** 빈 본문 (Tiptap 문서) */
export const EMPTY_DOC = '{"type":"doc","content":[{"type":"paragraph"}]}'

/** 페이지 목록을 {…page, children} 트리로 바꾼다. 순서는 서버가 준 그대로다. */
export function buildTree(pages) {
  const nodes = new Map(pages.map((page) => [page.boardPageId, { ...page, children: [] }]))
  const roots = []
  for (const node of nodes.values()) {
    // 상위가 목록에 없으면 잃어버리지 않게 최상위에 둔다.
    const parent = nodes.get(node.parentBoardPageId)
    if (parent) parent.children.push(node)
    else roots.push(node)
  }
  return roots
}

/** 최상위부터 바로 위까지의 상위 페이지 */
export function ancestorsOf(pages, pageId) {
  const byId = new Map(pages.map((page) => [page.boardPageId, page]))
  const path = []
  let parent = byId.get(byId.get(pageId)?.parentBoardPageId)
  // 같은 페이지를 다시 만나면 멈춘다.
  while (parent && !path.includes(parent)) {
    path.unshift(parent)
    parent = byId.get(parent.parentBoardPageId)
  }
  return path
}

// 같은 상위를 가진 페이지들 (서버가 준 순서)
const siblingsOf = (pages, parentId) =>
  pages.filter((page) => (page.parentBoardPageId ?? null) === parentId)

/** 페이지 아래의 모든 하위 페이지 ID */
export function descendantIds(pages, pageId) {
  const found = new Set()
  const queue = [pageId]
  while (queue.length) {
    const parentId = queue.shift()
    for (const page of siblingsOf(pages, parentId)) {
      if (page.boardPageId === pageId || found.has(page.boardPageId)) continue
      found.add(page.boardPageId)
      queue.push(page.boardPageId)
    }
  }
  return found
}

/**
 * 끌던 페이지를 다른 페이지의 앞('before'), 안('inside'), 뒤('after')에 놓았을 때의 위치
 * {parentBoardPageId, beforeBoardPageId}. 자기 자신이나 하위 페이지에는 놓을 수 없어 null
 */
export function dropTarget(pages, dragId, overId, zone) {
  const over = pages.find((page) => page.boardPageId === overId)
  if (!over || dragId === overId || descendantIds(pages, dragId).has(overId)) return null
  if (zone === 'inside') return { parentBoardPageId: overId, beforeBoardPageId: null }

  const parentId = over.parentBoardPageId ?? null
  const ids = siblingsOf(pages, parentId)
    .map((page) => page.boardPageId)
    .filter((id) => id !== dragId)
  const index = ids.indexOf(overId) + (zone === 'after' ? 1 : 0)
  return { parentBoardPageId: parentId, beforeBoardPageId: ids[index] ?? null }
}

/** 같은 층에서 한 칸 위(-1)나 아래(1)로 옮길 위치. 끝이라 옮길 수 없으면 null */
export function stepTarget(pages, pageId, step) {
  const page = pages.find((item) => item.boardPageId === pageId)
  if (!page) return null
  const parentId = page.parentBoardPageId ?? null
  const ids = siblingsOf(pages, parentId).map((item) => item.boardPageId)
  const next = ids.indexOf(pageId) + step
  if (next < 0 || next >= ids.length) return null
  const rest = ids.filter((id) => id !== pageId)
  return { parentBoardPageId: parentId, beforeBoardPageId: rest[next] ?? null }
}

/** 상위로 고를 수 있는 페이지를 트리 순서로. [{boardPageId, title, depth}] */
export function parentOptions(pages, pageId) {
  const excluded = descendantIds(pages, pageId).add(pageId)
  const walk = (nodes, depth) =>
    nodes
      .filter((node) => !excluded.has(node.boardPageId))
      .flatMap((node) => [
        { boardPageId: node.boardPageId, title: node.title, depth },
        ...walk(node.children, depth + 1),
      ])
  return walk(buildTree(pages), 0)
}

/** 지금 위치 {parentBoardPageId, beforeBoardPageId}. 옮긴 것을 되돌릴 때 쓴다. */
export function positionOf(pages, pageId) {
  const page = pages.find((item) => item.boardPageId === pageId)
  if (!page) return null
  const parentId = page.parentBoardPageId ?? null
  const ids = siblingsOf(pages, parentId).map((item) => item.boardPageId)
  return { parentBoardPageId: parentId, beforeBoardPageId: ids[ids.indexOf(pageId) + 1] ?? null }
}

/** target 으로 옮기면 새로 어떤 페이지 안으로 들어가는지. 상위가 그대로거나 최상위면 null */
export function movedInto(pages, pageId, target) {
  const parentId = target.parentBoardPageId
  if (!parentId || parentId === positionOf(pages, pageId)?.parentBoardPageId) return null
  return pages.find((page) => page.boardPageId === parentId) ?? null
}

/** 좁은 화면 위쪽의 현재 위치. 상위가 둘 이상이면 바로 위만 남기고 '…' 로 줄인다. */
export function crumbs(boardName, ancestors, title) {
  const parents = ancestors.map((page) => page.title)
  const shown = parents.length > 1 ? ['…', parents.at(-1)] : parents
  return [boardName, ...shown, title].filter(Boolean)
}

/** 원 댓글 뒤에 그 답글이 오게 늘어놓는다. */
export function threadComments(comments) {
  const tops = comments.filter((comment) => comment.parentCommentNo == null)
  return tops.flatMap((top) => [
    top,
    ...comments.filter((comment) => comment.parentCommentNo === top.commentNo),
  ])
}
