// 게시판 본문 크기와 파일 붙여넣기 판정 테스트
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isFileOnly, MAX_CONTENT_LENGTH, sizeError } from '../src/utils/pageContent.js'

const body = (contentTxt) => ({ title: '제목', contentTxt, versionNo: 1 })

test('한도 안의 본문은 안내가 없다', () => {
  assert.equal(sizeError(body('가'.repeat(MAX_CONTENT_LENGTH))), '')
})

test('글자 수가 한도를 넘으면 안내한다', () => {
  assert.notEqual(sizeError(body('a'.repeat(MAX_CONTENT_LENGTH + 1))), '')
})

test('글자 수가 적어도 요청 바이트가 한도를 넘으면 안내한다', () => {
  // 따옴표는 JSON 에서 2바이트, 이 문자는 6바이트가 된다.
  assert.notEqual(sizeError(body('\u0001'.repeat(MAX_CONTENT_LENGTH))), '')
})

test('글 없이 파일만 오면 막고 글이 함께 오면 받는다', () => {
  assert.equal(isFileOnly({ files: [{}], types: ['Files'] }), true)
  assert.equal(isFileOnly({ files: [{}], types: ['text/html', 'Files'] }), true)
  assert.equal(isFileOnly({ files: [{}], types: ['text/plain', 'Files'] }), false)
  assert.equal(isFileOnly({ files: [], types: ['text/html'] }), false)
  assert.equal(isFileOnly(null), false)
})
