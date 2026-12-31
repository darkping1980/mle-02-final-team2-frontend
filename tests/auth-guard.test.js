import test from 'node:test'
import assert from 'node:assert/strict'
import { createAuthGuard } from '../src/router/authGuard.js'

const route = (meta = {}, name = 'Protected') => ({ name, matched: [{ meta }] })

test('public routes are allowed without reading the session', async () => {
  const getSession = () => assert.fail('unexpected')
  assert.equal(await createAuthGuard(getSession)(route({}, 'Main')), true)
})

test('protected routes need a session and fail closed', async () => {
  const guard = (getSession) => createAuthGuard(getSession)(route({ requiresAuth: true }))
  assert.equal(await guard(() => ({ accessToken: 't' })), true)
  assert.deepEqual(await guard(() => null), { name: 'Main' })
  assert.deepEqual(await guard(() => { throw new Error('broken') }), { name: 'Main' })
})

test('admin routes remain disabled even with a session', async () => {
  const getSession = () => ({ accessToken: 't' })
  assert.deepEqual(await createAuthGuard(getSession)(route({ requiresAdmin: true })), { name: 'Main' })
})

test('a protected Main route cannot fail open or redirect to itself', async () => {
  assert.equal(await createAuthGuard(() => null)(route({ requiresAuth: true }, 'Main')), false)
  assert.equal(await createAuthGuard(() => null)(route({ requiresAdmin: true }, 'Main')), false)
})
