// 게시판 글자색·배경색. 붙여넣은 값과 저장된 값 중 안전한 색 표기만 통과시킨다.

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i
const RGB = /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i

/** #hex 나 rgb() 면 그 값, 아니면 null. 색 이름, url(), 여러 선언이 섞인 값은 버린다. */
export function safeColor(value) {
  const color = typeof value === 'string' ? value.trim() : ''
  return HEX.test(color) || RGB.test(color) ? color : null
}

/** 툴바에서 고르는 글자색 [값, 이름] */
export const TEXT_COLORS = [
  ['#d93025', '빨강'],
  ['#e8710a', '주황'],
  ['#188038', '초록'],
  ['#1a73e8', '파랑'],
  ['#8430ce', '보라'],
  ['#5f6368', '회색'],
]

/** 툴바에서 고르는 배경색(형광펜) [값, 이름] */
export const BACKGROUND_COLORS = [
  ['#fff2a8', '노랑'],
  ['#c8f7c5', '연두'],
  ['#cfe8ff', '하늘'],
  ['#fbd0d9', '분홍'],
  ['#e9d5ff', '연보라'],
  ['#e2e8f0', '연회색'],
]
