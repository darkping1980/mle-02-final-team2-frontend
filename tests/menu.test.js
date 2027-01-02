// 머리글 메뉴 고르기·불러오기 테스트
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createMenuLoader, linkableMenus } from '../src/utils/menu.js'

const approved = { mbrId: 'm1', aprvStatusCd: 'APPROVED' }
const main = { menuId: 'MAIN', menuUrl: '/main' }

test('경로가 없는 묶음 메뉴와 바깥 주소는 링크로 그리지 않는다', () => {
  const menus = [
    main,
    { menuId: 'ADMIN', menuUrl: null },
    { menuId: 'A', menuUrl: '//example.com' },
    { menuId: 'B', menuUrl: 'https://example.com' },
  ]
  assert.deepEqual(linkableMenus(menus), [main])
  assert.deepEqual(linkableMenus(null), [])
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
  assert.deepEqual(shown, [main])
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
