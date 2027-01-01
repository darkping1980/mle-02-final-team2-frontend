import assert from 'node:assert/strict'
import test from 'node:test'
import {
  composeQuestion,
  mergeFields,
  missingLabels,
  pickPhotos,
  targetSize,
} from '../src/composables/photo.js'

const field = (name, value, basis = 'READ') => ({ name, value, basis })
const file = (name, type) => ({ name, type })

test('긴 변을 1600 으로 줄이고 작은 사진은 키우지 않는다', () => {
  assert.deepEqual(targetSize(3024, 4032), { width: 1200, height: 1600 })
  assert.deepEqual(targetSize(800, 600), { width: 800, height: 600 })
})

test('사진만 남은 자리만큼 고른다', () => {
  const files = [
    file('a.jpg', 'image/jpeg'),
    file('note.pdf', 'application/pdf'),
    file('b.HEIC', ''),
    file('c.png', 'image/png'),
  ]
  assert.deepEqual(
    pickPhotos(files, 1).map((each) => each.name),
    ['a.jpg', 'b.HEIC'],
  )
  assert.equal(pickPhotos(files, 3).length, 0)
})

test('읽은 값이 추정보다 앞서고 다른 값은 잇는다', () => {
  const merged = mergeFields([
    { fields: [field('material', '플라스틱', 'GUESS'), field('spec', '90g')] },
    { fields: [field('material', '설탕'), field('spec', '100g'), field('use', '간식', 'GUESS')] },
    null,
  ])
  assert.deepEqual(merged.material, { value: '설탕', isGuess: false })
  assert.deepEqual(merged.use, { value: '간식', isGuess: true })
  assert.equal(merged.spec.value, '90g / 100g')
  assert.deepEqual(merged.model, { value: '', isGuess: false })
})

test('추정 표시를 붙여 질문을 만들고 빈 필수 항목을 알린다', () => {
  const values = mergeFields([
    { fields: [field('productName', '캔디'), field('use', '간식', 'GUESS')] },
  ])
  assert.deepEqual(missingLabels(values), ['재질·원재료'])
  assert.equal(
    composeQuestion(values),
    '품명: 캔디\n용도: 간식 (사진으로 추정)\n위 물품을 수입하려고 해요. HS 코드와 관세율을 알려주세요.',
  )
})

test('품명·재질·용도가 모두 비면 질문을 만들지 않는다', () => {
  assert.equal(composeQuestion(mergeFields([{ fields: [field('spec', '90g')] }])), '')
})
