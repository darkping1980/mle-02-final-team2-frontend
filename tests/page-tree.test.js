// 게시판 트리·경로·댓글 순서 테스트
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ancestorsOf, buildTree, EMPTY_DOC, threadComments } from '../src/utils/pageTree.js'

const pages = [
  { boardPageId: 'a', parentBoardPageId: null },
  { boardPageId: 'c', parentBoardPageId: 'b' },
  { boardPageId: 'b', parentBoardPageId: 'a' },
  { boardPageId: 'x', parentBoardPageId: 'none' },
]

test('상위 페이지 아래에 하위 페이지를 넣고 상위를 잃은 페이지는 최상위에 둔다', () => {
  const tree = buildTree(pages)
  assert.deepEqual(
    tree.map((node) => node.boardPageId),
    ['a', 'x'],
  )
  assert.equal(tree[0].children[0].children[0].boardPageId, 'c')
})

test('상위 페이지 경로는 최상위부터 나온다', () => {
  assert.deepEqual(
    ancestorsOf(pages, 'c').map((page) => page.boardPageId),
    ['a', 'b'],
  )
  assert.deepEqual(ancestorsOf(pages, 'a'), [])
})

test('답글은 원 댓글 바로 뒤에 온다', () => {
  const comments = [
    { commentNo: 1, parentCommentNo: null },
    { commentNo: 2, parentCommentNo: null },
    { commentNo: 3, parentCommentNo: 1 },
  ]
  assert.deepEqual(
    threadComments(comments).map((comment) => comment.commentNo),
    [1, 3, 2],
  )
})

test('빈 본문은 Tiptap 문서다', () => {
  assert.equal(JSON.parse(EMPTY_DOC).type, 'doc')
})
