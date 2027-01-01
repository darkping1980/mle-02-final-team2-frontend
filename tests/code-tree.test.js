// 번호 고르기 트리 판단(codeTree) 테스트
import assert from 'node:assert/strict'
import test from 'node:test'

import {
  countPicks,
  findPath,
  formatCode,
  initialOpen,
  isSelectionComplete,
  searchTree,
} from '../src/composables/codeTree.js'

const node = (key, label, pick = '', children = [], code = '') => ({
  key,
  label,
  pick,
  code,
  hints: [],
  children,
})
const nodes = [
  node(
    'chapter:85',
    '전기기기',
    '',
    [
      node(
        '8518',
        '마이크로폰과 헤드폰',
        '',
        [
          node(
            '851830',
            '헤드폰과 이어폰',
            '851830',
            [node('8518309000', '기타', '8518309000', [], '8518.30-9000')],
            '8518.30-□□□□',
          ),
        ],
        '8518.□□-□□□□',
      ),
    ],
    '제85류',
  ),
  node(
    'chapter:39',
    '플라스틱',
    '',
    [node('3926', '그 밖의 플라스틱 제품', '', [], '3926.□□-□□□□')],
    '제39류',
  ),
]
const keys = (set) => [...set].sort()

test('정해지지 않은 자리는 □ 로 채운다', () => {
  assert.equal(formatCode('851830'), '8518.30-□□□□')
  assert.equal(formatCode('8518309000'), '8518.30-9000')
  assert.equal(formatCode(''), '')
})

test('고른 번호까지의 경로를 류부터 돌려준다', () => {
  assert.deepEqual(
    findPath(nodes, '8518309000').map((n) => n.key),
    ['chapter:85', '8518', '851830', '8518309000'],
  )
  assert.deepEqual(findPath(nodes, ''), [])
})

test('고를 수 있는 번호 안쪽은 세지 않는다', () => {
  assert.equal(countPicks(nodes[0]), 1)
  assert.equal(countPicks(nodes[1]), 0)
})

test('처음에는 류와 고른 번호까지의 길을 펼친다', () => {
  assert.deepEqual(keys(initialOpen(nodes, '')), ['chapter:39', 'chapter:85'])
  assert.deepEqual(keys(initialOpen(nodes, '8518309000')), [
    '8518',
    '851830',
    'chapter:39',
    'chapter:85',
  ])
})

test('품명이나 번호로 찾으면 그 길만 보인다', () => {
  const byName = searchTree(nodes, '이어폰')
  assert.deepEqual(keys(byName.visible), ['8518', '851830', '8518309000', 'chapter:85'])
  assert.deepEqual(keys(byName.open), ['8518', 'chapter:85'])
  assert.deepEqual(keys(searchTree(nodes, '3926').visible), ['3926', 'chapter:39'])
  assert.equal(searchTree(nodes, '  '), null)
})

test('고를 번호가 있는 물품을 모두 골라야 완료다', () => {
  const items = [
    { id: 'I1', nodes },
    { id: 'I2', nodes },
  ]
  assert.equal(isSelectionComplete(items, { I1: '851830' }), false)
  assert.equal(isSelectionComplete(items, { I1: '851830', I2: '8518309000' }), true)
  assert.equal(isSelectionComplete([{ id: 'I3', nodes: [nodes[1]] }], {}), false)
})
