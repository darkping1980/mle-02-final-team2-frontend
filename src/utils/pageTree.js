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

/** 원 댓글 뒤에 그 답글이 오게 늘어놓는다. */
export function threadComments(comments) {
  const tops = comments.filter((comment) => comment.parentCommentNo == null)
  return tops.flatMap((top) => [
    top,
    ...comments.filter((comment) => comment.parentCommentNo === top.commentNo),
  ])
}
