// 게시판 트리·경로·댓글 순서 테스트
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  ancestorsOf,
  buildTree,
  crumbs,
  descendantIds,
  dropTarget,
  EMPTY_DOC,
  movedInto,
  parentOptions,
  positionOf,
  stepTarget,
  threadComments,
} from '../src/utils/pageTree.js'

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

// a, b, c 가 최상위이고 a 아래에 a1, a1 아래에 a2
const moving = [
  { boardPageId: 'a', parentBoardPageId: null, title: 'a' },
  { boardPageId: 'a1', parentBoardPageId: 'a', title: 'a1' },
  { boardPageId: 'b', parentBoardPageId: null, title: 'b' },
  { boardPageId: 'a2', parentBoardPageId: 'a1', title: 'a2' },
  { boardPageId: 'c', parentBoardPageId: null, title: 'c' },
]
const at = (parentBoardPageId, beforeBoardPageId) => ({ parentBoardPageId, beforeBoardPageId })

test('놓은 자리에 따라 앞, 뒤, 안쪽 위치가 된다', () => {
  assert.deepEqual(dropTarget(moving, 'c', 'a', 'before'), at(null, 'a'))
  assert.deepEqual(dropTarget(moving, 'c', 'a', 'after'), at(null, 'b'))
  assert.deepEqual(dropTarget(moving, 'a', 'c', 'after'), at(null, null))
  assert.deepEqual(dropTarget(moving, 'c', 'b', 'inside'), at('b', null))
  assert.deepEqual(dropTarget(moving, 'a2', 'b', 'before'), at(null, 'b'))
})

test('자기 자신과 하위 페이지에는 놓을 수 없다', () => {
  assert.equal(dropTarget(moving, 'a', 'a', 'inside'), null)
  assert.equal(dropTarget(moving, 'a', 'a2', 'inside'), null)
  assert.equal(dropTarget(moving, 'a', 'a1', 'before'), null)
  assert.deepEqual([...descendantIds(moving, 'a')], ['a1', 'a2'])
})

test('위로·아래로는 같은 층에서 한 칸 옮기고 끝에서는 null 이다', () => {
  assert.deepEqual(stepTarget(moving, 'b', -1), at(null, 'a'))
  assert.deepEqual(stepTarget(moving, 'b', 1), at(null, null))
  assert.deepEqual(stepTarget(moving, 'a', 1), at(null, 'c'))
  assert.equal(stepTarget(moving, 'a', -1), null)
  assert.equal(stepTarget(moving, 'a1', 1), null)
})

test('상위로 고를 수 있는 목록에는 자기와 하위 페이지가 없다', () => {
  assert.deepEqual(
    parentOptions(moving, 'a1').map((item) => `${item.boardPageId}:${item.depth}`),
    ['a:0', 'b:0', 'c:0'],
  )
})

test('지금 위치로 다시 옮기면 원래대로 돌아간다', () => {
  assert.deepEqual(positionOf(moving, 'b'), at(null, 'c'))
  assert.deepEqual(positionOf(moving, 'c'), at(null, null))
  assert.deepEqual(positionOf(moving, 'a2'), at('a1', null))
})

test('다른 페이지 안으로 들어갈 때만 되돌리기 대상을 알려 준다', () => {
  assert.equal(movedInto(moving, 'c', at('b', null)).title, 'b')
  assert.equal(movedInto(moving, 'a1', at('a', null)), null)
  assert.equal(movedInto(moving, 'a1', at(null, null)), null)
})

test('현재 위치는 상위가 길면 바로 위만 남긴다', () => {
  assert.deepEqual(crumbs('공지', [], '글'), ['공지', '글'])
  assert.deepEqual(crumbs('공지', [{ title: '가' }, { title: '나' }], '글'), [
    '공지',
    '…',
    '나',
    '글',
  ])
  assert.deepEqual(crumbs('공지', [], undefined), ['공지'])
})
