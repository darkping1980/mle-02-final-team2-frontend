// 답변 Markdown 변환(markdown) 테스트
import assert from 'node:assert/strict'
import test from 'node:test'

import { renderMarkdown } from '../src/composables/markdown.js'

test('제목과 표를 HTML 로 바꾼다', () => {
  const html = renderMarkdown('## 결과\n\n| 번호 | 품명 |\n|---|---|\n| 8518 | 이어폰 |')
  assert.match(html, /<h2>결과<\/h2>/)
  assert.match(html, /<td>8518<\/td>/)
})

test('원문의 HTML 과 위험한 링크는 실행되지 않는다', () => {
  const html = renderMarkdown('<img src=x onerror=alert(1)>\n\n[링크](javascript:alert(1))')
  assert.doesNotMatch(html, /<img/)
  assert.doesNotMatch(html, /href="javascript:/)
})

test('그림 문법은 외부 주소를 부르지 않는다', () => {
  assert.doesNotMatch(renderMarkdown('![x](https://example.com/a.png)'), /<img/)
})

test('링크는 새 탭에서 연다', () => {
  assert.match(
    renderMarkdown('[법령](https://example.com)'),
    /target="_blank" rel="noopener noreferrer"/,
  )
})

test('값이 없으면 빈 문자열이다', () => {
  assert.equal(renderMarkdown(null), '')
})
