// 회원 관리 화면의 표시 규칙(memberList) 테스트
import assert from 'node:assert/strict'
import test from 'node:test'

import { actionsFor, filterMembers, statusLabel } from '../src/auth/memberList.js'

const member = (aprvStatusCd, roleCd = 'USER') => ({ aprvStatusCd, roleCd })
const actions = (m) => actionsFor(m).map((item) => item.action)

test('지금 할 수 있는 처리만 보여 준다', () => {
  assert.deepEqual(actions(member('PENDING')), ['approve', 'reject'])
  assert.deepEqual(actions(member('APPROVED')), ['reject'])
  assert.deepEqual(actions(member('REJECTED')), ['approve'])
  assert.deepEqual(actions(member('APPROVED', 'ADMIN')), [])
})

test('상태로 거르고 이름을 붙인다', () => {
  const all = [member('PENDING'), member('APPROVED')]
  assert.equal(filterMembers(all, '').length, 2)
  assert.equal(filterMembers(all, 'PENDING').length, 1)
  assert.equal(statusLabel('REJECTED'), '거절')
  assert.equal(statusLabel('OTHER'), 'OTHER')
})
