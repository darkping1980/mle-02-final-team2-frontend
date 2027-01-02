// 같은 요청이 두 번 나가지 않는지 확인
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createPending } from '../src/utils/pending.js'

test('진행 중에 다시 부르면 한 번만 실행된다', async () => {
  const pending = createPending()
  let calls = 0
  let finish
  const task = () => {
    calls += 1
    return new Promise((resolve) => (finish = resolve))
  }
  const first = pending.run('save', task)
  assert.equal(pending.has('save'), true)
  assert.equal(await pending.run('save', task), undefined)
  finish('done')
  assert.equal(await first, 'done')
  assert.equal(calls, 1)
  assert.equal(pending.has('save'), false)
})

test('실패해도 다시 누를 수 있다', async () => {
  const pending = createPending()
  await assert.rejects(pending.run('save', () => Promise.reject(new Error('x'))))
  assert.equal(await pending.run('save', async () => 1), 1)
})
