// 결정 사례 원문은 PDF 에서 뽑아 화면 한 줄마다 줄바꿈이 있다. 문단 단위로 이어 붙인다.
// 줄바꿈만 없애거나 공백으로 바꾸고 글자는 빼지 않는다.

const BODY_MARK = '[고시 원문]'

// 새 문단을 여는 줄: 글머리표, 조항 번호, 원문자, 적용일·시행일, 표 머리
const STARTS =
  /^([ㅇ○□■◦·•※*]|-(\s|$)|\[|[①-⑳]|\(적용일\)|\(시행일\)|[가-하]\.\s|\d{1,3}\.\s|번호$)/
// 한 줄로 끝나는 줄: 고시 번호, 날짜
const ALONE = /^(제\d{4}-\d+호|\(\d{4}\.\s?\d{1,2}\.\s?\d{1,2}\.?\))$/
const ROW_NUMBER = /^\d{1,2}$/

// 낱말 중간에서 끊긴 한글은 붙이고, 영문·숫자끼리는 띄운다.
function join(left, right) {
  const isSpaced = /[A-Za-z0-9,;]$/.test(left) && /^[A-Za-z0-9(]/.test(right)
  return left + (isSpaced ? ' ' : '') + right
}

// 잘린 줄들을 문단으로 다시 묶는다. 근거를 펼쳐 볼 때 실행된다.
function reflow(body) {
  const paragraphs = []
  let isOpen = false
  let isTable = false
  for (const line of body.split('\n').map((each) => each.trim())) {
    if (!line) {
      isOpen = false
      continue
    }
    // 표 안에서 숫자만 있는 줄은 다음 행의 시작이다.
    const isRow = isTable && ROW_NUMBER.test(line)
    if (line === '번호') isTable = true
    else if (STARTS.test(line)) isTable = false

    if (isRow) paragraphs.push(`${line} `)
    else if (isOpen && !STARTS.test(line) && !ALONE.test(line)) {
      paragraphs.push(join(paragraphs.pop(), line))
    } else paragraphs.push(line)
    isOpen = !ALONE.test(line)
  }
  return paragraphs.join('\n')
}

// [고시 원문] 아래만 정리한다. 위의 요약 줄과 해석 규정은 이미 문단 단위라 그대로 둔다.
export function tidyEvidenceText(text) {
  const at = text.indexOf(BODY_MARK)
  if (at < 0) return text
  const head = text.slice(0, at + BODY_MARK.length)
  return `${head}\n${reflow(text.slice(at + BODY_MARK.length))}`
}
