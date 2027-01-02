// 게시판 첨부 제한과 그림 주소 판정 테스트
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  attachPath,
  fileError,
  formatSize,
  isAttachSrc,
  MAX_FILE_BYTES,
} from '../src/utils/attach.js'

test('허용한 확장자와 크기만 올릴 수 있다', () => {
  assert.equal(fileError({ name: '보고서.PDF', size: MAX_FILE_BYTES }), '')
  assert.notEqual(fileError({ name: 'a.pdf', size: MAX_FILE_BYTES + 1 }), '')
  assert.notEqual(fileError({ name: 'a.pdf', size: 0 }), '')
  assert.notEqual(fileError({ name: 'a.svg', size: 1 }), '')
  assert.notEqual(fileError({ name: 'pdf', size: 1 }), '')
})

test('첨부 API 경로만 그림 주소로 받는다', () => {
  assert.equal(isAttachSrc(attachPath('20270102_000001', '20270102_000002', 3)), true)
  assert.equal(isAttachSrc('https://example.com/api/boards/1/pages/2/attachments/3'), false)
  assert.equal(isAttachSrc('//evil/api/boards/1/pages/2/attachments/3'), false)
  assert.equal(isAttachSrc('data:image/png;base64,AAAA'), false)
  assert.equal(isAttachSrc('/api/boards/../pages/2/attachments/3'), false)
  assert.equal(isAttachSrc(undefined), false)
})

test('크기를 읽기 좋게 적는다', () => {
  assert.equal(formatSize(10), '10B')
  assert.equal(formatSize(2048), '2KB')
  assert.equal(formatSize(1024 * 1024 * 1.5), '1.5MB')
})
