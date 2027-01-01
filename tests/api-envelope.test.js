// 백엔드 응답 해석(apiEnvelope) 테스트
import assert from 'node:assert/strict'
import test from 'node:test'

import { toApiError, unwrapData } from '../src/composables/apiEnvelope.js'

const login = { accessToken: 'token', expiresIn: 3600, member: { mbrId: '1' } }

test('공통 응답 틀은 data 만 꺼낸다', () => {
  assert.deepEqual(
    unwrapData({ requestId: 'r1', status: 'SUCCESS', data: login, error: null }),
    login,
  )
})

test('이전 형식은 그대로 둔다', () => {
  assert.deepEqual(unwrapData(login), login)
  assert.deepEqual(unwrapData({ status: 'UP' }), { status: 'UP' })
})

test('새 형식과 이전 형식의 오류에서 문구와 코드를 읽는다', () => {
  const detail = { code: 'INVALID_GOOGLE_TOKEN', message: '확인할 수 없습니다.' }

  for (const body of [{ requestId: 'r2', status: 'ERROR', data: null, error: detail }, detail]) {
    const error = toApiError(body)
    assert.equal(error.message, detail.message)
    assert.equal(error.code, detail.code)
  }
})

test('본문이 없으면 기본 문구를 쓴다', () => {
  assert.equal(toApiError(null).message, '요청 처리에 실패했습니다.')
})
