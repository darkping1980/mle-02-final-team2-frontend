import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createNonce } from '../src/auth/nonce.js'

test('nonce sent to Google is the SHA-256 hex of the raw nonce sent to Supabase', async () => {
  const { raw, hashed } = await createNonce()
  assert.match(raw, /^[0-9a-f]{64}$/)
  assert.equal(hashed, createHash('sha256').update(raw).digest('hex'))
})

test('every sign-in attempt gets a new nonce', async () => {
  assert.notEqual((await createNonce()).raw, (await createNonce()).raw)
})
