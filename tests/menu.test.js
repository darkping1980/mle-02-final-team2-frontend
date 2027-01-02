// 머리글 메뉴 고르기·불러오기 테스트
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createMenuLoader, isCurrentMenu, menuTree } from '../src/utils/menu.js'

const approved = { mbrId: 'm1', aprvStatusCd: 'APPROVED' }
const main = { menuId: 'MAIN', menuUrl: '/main' }

test('묶음 메뉴는 하위 메뉴를 담고, 빈 묶음과 바깥 주소는 뺀다', () => {
  const tree = menuTree([
    main,
    { menuId: 'ADMIN', menuUrl: null },
    { menuId: 'ADMIN_MEMBER', parentMenuId: 'ADMIN', menuUrl: '/admin/members' },
    { menuId: 'EMPTY', menuUrl: null },
    { menuId: 'A', menuUrl: '//example.com' },
    { menuId: 'B', menuUrl: 'https://example.com' },
  ])
  assert.deepEqual(
    tree.map((menu) => menu.menuId),
    ['MAIN', 'ADMIN'],
  )
  assert.deepEqual(
    tree[1].children.map((menu) => menu.menuId),
    ['ADMIN_MEMBER'],
  )
  assert.deepEqual(menuTree(null), [])
})

test('지금 화면의 메뉴와 그 묶음을 알아본다', () => {
  const board = { menuUrl: '/board', children: [] }
  assert.equal(isCurrentMenu('/board/1/2', board), true)
  assert.equal(isCurrentMenu('/boards', board), false)
  const group = { menuUrl: null, children: [{ menuUrl: '/admin/members' }] }
  assert.equal(isCurrentMenu('/admin/members', group), true)
  assert.equal(isCurrentMenu('/main', group), false)
})

test('승인 회원만 메뉴를 받는다', async () => {
  let calls = 0
  let shown
  const load = createMenuLoader(
    async () => {
      calls += 1
      return [main]
    },
    (list) => (shown = list),
  )

  await load(null)
  await load({ mbrId: 'm2', aprvStatusCd: 'PENDING' })
  assert.equal(calls, 0)
  assert.deepEqual(shown, [])

  await load(approved)
  assert.deepEqual(shown, [{ ...main, children: [] }])
})

test('메뉴 요청이 실패하면 빈 메뉴로 둔다', async () => {
  let shown
  const load = createMenuLoader(
    () => Promise.reject(new Error('fail')),
    (list) => (shown = list),
  )

  await load(approved)
  assert.deepEqual(shown, [])
})

test('로그아웃 뒤에 도착한 이전 응답은 버린다', async () => {
  let respond
  let shown
  const load = createMenuLoader(
    () => new Promise((resolve) => (respond = resolve)),
    (list) => (shown = list),
  )

  const pending = load(approved)
  await load(null)
  respond([main])
  await pending
  assert.deepEqual(shown, [])
})
