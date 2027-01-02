// 글자색·배경색: 허용하는 색 표기와, 저장한 본문을 편집기 규칙으로 다시 읽어도 색이 남는지
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getSchema } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { colorExtensions } from '../src/components/board/textColor.js'
import { safeColor } from '../src/utils/color.js'

const schema = getSchema([StarterKit, ...colorExtensions])
const colored = (attrs) => ({
  type: 'doc',
  content: [
    {
      type: 'paragraph',
      content: [{ type: 'text', text: '색', marks: [{ type: 'textStyle', attrs }] }],
    },
  ],
})

test('#hex 와 rgb() 만 색으로 받는다', () => {
  for (const ok of ['#fff', '#1A73E8', 'rgb(255, 0, 0)', ' rgb(0,0,0) ']) {
    assert.equal(safeColor(ok), ok.trim())
  }
  for (const bad of [
    'red',
    'rgba(0,0,0,0)',
    'transparent',
    'url(x)',
    'var(--x)',
    '#fff;position:fixed',
    'rgb(0,0,0) !important',
    '',
    null,
  ]) {
    assert.equal(safeColor(bad), null)
  }
})

test('저장한 본문을 다시 읽어 저장해도 색이 남는다', () => {
  const doc = colored({ color: '#d93025', backgroundColor: 'rgb(255, 242, 168)' })
  // 저장할 때처럼 문자열로 바꿔 비교한다.
  assert.deepEqual(JSON.parse(JSON.stringify(schema.nodeFromJSON(doc).toJSON())), doc)
})

test('저장된 값이 색이 아니면 화면에 style 로 나가지 않는다', () => {
  const doc = colored({
    color: 'red;position:fixed',
    backgroundColor: 'url(https://example.com/a)',
  })
  const mark = schema.nodeFromJSON(doc).firstChild.firstChild.marks[0]
  const [, attributes] = mark.type.spec.toDOM(mark, true)
  assert.equal(attributes.style, undefined)
})
