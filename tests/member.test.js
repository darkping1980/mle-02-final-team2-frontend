// 승인·권한 판정(member) 테스트
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isAdmin, isApproved, isBlocked } from '../src/auth/member.js'

test('대기·거절 회원만 막고 상태가 없는 이전 응답은 막지 않는다', () => {
  assert.equal(isBlocked({ aprvStatusCd: 'PENDING' }), true)
  assert.equal(isBlocked({ aprvStatusCd: 'REJECTED' }), true)
  assert.equal(isBlocked({ aprvStatusCd: 'APPROVED' }), false)
  assert.equal(isBlocked({ mbrId: 'm1' }), false)
  assert.equal(isBlocked(null), false)
})

test('승인된 관리자만 관리자다', () => {
  assert.equal(isAdmin({ roleCd: 'ADMIN', aprvStatusCd: 'APPROVED' }), true)
  assert.equal(isAdmin({ roleCd: 'ADMIN', aprvStatusCd: 'PENDING' }), false)
  assert.equal(isAdmin({ roleCd: 'USER', aprvStatusCd: 'APPROVED' }), false)
  assert.equal(isAdmin(null), false)
})

test('승인된 회원만 질문할 수 있다', () => {
  assert.equal(isApproved({ aprvStatusCd: 'APPROVED' }), true)
  assert.equal(isApproved({ aprvStatusCd: 'PENDING' }), false)
  assert.equal(isApproved({ mbrId: 'm1' }), false)
  assert.equal(isApproved(null), false)
})
