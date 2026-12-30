import test from 'node:test'
import assert from 'node:assert/strict'
import { createAuthGuard } from '../src/router/authGuard.js'

const route = (meta = {}, name = 'Protected') => ({ name, matched: [{ meta }] })

test('public OAuth callback is allowed without consuming the code or accessing session', async () => {
  let called = false
  const auth = { getSession: async () => { called = true; throw new Error('unexpected') } }
  assert.equal(await createAuthGuard(auth)(route({}, 'Main')), true)
  assert.equal(called, false)
})

test('protected routes wait for session initialization and fail closed', async () => {
  let resolveSession
  const auth = { getSession: () => new Promise((resolve) => { resolveSession = resolve }) }
  let settled = false
  const result = createAuthGuard(auth)(route({ requiresAuth: true })).then((value) => { settled = true; return value })
  await Promise.resolve()
  assert.equal(settled, false)
  resolveSession({ data: { session: {} }, error: null })
  assert.equal(await result, true)
  assert.deepEqual(await createAuthGuard({ getSession: async () => ({ data: { session: null } }) })(route({ requiresAuth: true })), { name: 'Main' })
  assert.deepEqual(await createAuthGuard({ getSession: async () => { throw new Error('offline') } })(route({ requiresAuth: true })), { name: 'Main' })
})

test('admin routes remain disabled even with a session', async () => {
  const auth = { getSession: async () => ({ data: { session: {} } }) }
  assert.deepEqual(await createAuthGuard(auth)(route({ requiresAdmin: true })), { name: 'Main' })
})

test('a protected Main route cannot fail open or redirect to itself', async () => {
  const auth = { getSession: async () => ({ data: { session: null } }) }
  assert.equal(await createAuthGuard(auth)(route({ requiresAuth: true }, 'Main')), false)
  assert.equal(await createAuthGuard(auth)(route({ requiresAdmin: true }, 'Main')), false)
})
