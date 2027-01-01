// 토큰 보관소(tokenStore) 테스트
import test from 'node:test'
import assert from 'node:assert/strict'
import { authorizationHeader, clearSession, getSession, onSessionChange, saveSession, useStorage } from '../src/auth/tokenStore.js'

const items = new Map()
useStorage({
  getItem: (key) => items.get(key) ?? null,
  setItem: (key, value) => items.set(key, value),
  removeItem: (key) => items.delete(key),
})

test('a saved session is readable until it expires', () => {
  saveSession({ accessToken: 't', expiresIn: 3600, member: { mbrId: '1' } })
  assert.equal(getSession().member.mbrId, '1')
  assert.equal(getSession(Date.now() + 3601 * 1000), null)
  clearSession()
  assert.equal(getSession(), null)
})

test('listeners are told about login, logout and expiry', async () => {
  const seen = []
  const stop = onSessionChange((session) => seen.push(session?.accessToken ?? null))
  saveSession({ accessToken: 'short', expiresIn: 0.05, member: {} })
  await new Promise((resolve) => setTimeout(resolve, 120))
  stop()
  assert.deepEqual(seen, [null, 'short', null])
})

test('a broken stored value counts as logged out', () => {
  items.set('team2.auth', '{')
  assert.equal(getSession(), null)
})

test('the request header carries the saved token', () => {
  clearSession()
  assert.equal(authorizationHeader(), null)
  saveSession({ accessToken: 'abc', expiresIn: 60, member: {} })
  assert.equal(authorizationHeader(), 'Bearer abc')
  clearSession()
})
