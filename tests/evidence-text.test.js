import assert from 'node:assert/strict'
import test from 'node:test'
import { tidyEvidenceText } from '../src/composables/evidenceText.js'

const lines = (...rows) => rows.join('\n')

test('고시 원문의 줄바꿈을 문단 단위로 잇는다', () => {
  const text = lines(
    '[고시 원문]',
    '제2024-47호',
    '(2024.10.14.)',
    '다음과같이고시합니',
    '다.',
    'ㅇ 변경사유',
    '- 음성재생기',
    '능이있는물품',
    'Wireless',
    'Speaker EVOLVE2',
    '65 STEREO',
  )
  assert.equal(
    tidyEvidenceText(text),
    lines(
      '[고시 원문]',
      '제2024-47호',
      '(2024.10.14.)',
      '다음과같이고시합니다.',
      'ㅇ 변경사유',
      '- 음성재생기능이있는물품Wireless Speaker EVOLVE2 65 STEREO',
    ),
  )
})

test('표는 번호마다 한 문단으로 둔다', () => {
  const text = lines('[고시 원문]', '번호', '품명', '1', 'JABRA', '2', 'COWON', 'ㅇ 물품설명')
  assert.equal(
    tidyEvidenceText(text),
    lines('[고시 원문]', '번호품명', '1 JABRA', '2 COWON', 'ㅇ 물품설명'),
  )
})

test('글자는 하나도 빠지지 않는다', () => {
  const text = lines('연번 1', '[고시 원문]', 'ㅇ 가', '나 다', '', '8518.30-9000호에', '분류')
  const solid = (value) => value.replace(/\s/g, '')
  assert.equal(solid(tidyEvidenceText(text)), solid(text))
})

test('고시 원문 표시가 없으면 그대로 둔다', () => {
  const rule = lines('관세율표 제85류 주', '1. 제외한다.', '가. 모포')
  assert.equal(tidyEvidenceText(rule), rule)
})
