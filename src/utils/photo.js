// 사진으로 묻기의 계산: 줄일 크기, 고를 수 있는 파일, 여러 장의 결과 합치기, 질문 글 만들기.

// 사진 장수, 긴 변 길이(px), 항목 한 칸의 글자 수 한도
export const MAX_PHOTOS = 3
export const MAX_SIDE = 1600
// 운영 서버 앞단(nginx)의 기본 본문 한도 1MB 안쪽으로 보낸다.
export const MAX_BYTES = 900 * 1024
export const MAX_VALUE = 300

// 사진에서 읽는 항목. name 은 서버가 쓰는 이름, label 은 화면 이름
export const FIELDS = [
  { name: 'productName', label: '품명' },
  { name: 'material', label: '재질·원재료' },
  { name: 'use', label: '용도' },
  { name: 'spec', label: '규격·용량' },
  { name: 'model', label: '모델명' },
]
// 품목분류에 꼭 필요해서 비어 있으면 다시 묻는 항목
const REQUIRED = ['material', 'use']

/** 긴 변이 side 를 넘지 않는 크기. 작은 사진은 키우지 않는다. */
export function targetSize(width, height, side = MAX_SIDE) {
  const ratio = Math.min(1, side / Math.max(width, height))
  return { width: Math.round(width * ratio), height: Math.round(height * ratio) }
}

/** 고른 파일 중 남은 자리만큼의 사진. HEIC 는 형식 이름이 비어 있을 수 있어 확장자도 본다. */
export function pickPhotos(files, current) {
  const images = Array.from(files).filter(
    (file) => file.type.startsWith('image/') || /\.(heic|heif)$/i.test(file.name),
  )
  return images.slice(0, Math.max(0, MAX_PHOTOS - current))
}

/**
 * 사진별 읽기 결과를 항목별 {value, isGuess} 로 합친다.
 * 적힌 글을 읽은 값이 있으면 추정은 버리고, 서로 다른 값은 " / " 로 잇는다.
 */
// 사진을 모두 읽은 뒤 한 번 실행된다.
export function mergeFields(results) {
  const all = results.flatMap((result) => result?.fields ?? [])
  const pairs = FIELDS.map(({ name }) => {
    const found = all.filter((field) => field.name === name)
    const read = found.filter((field) => field.basis === 'READ')
    const used = read.length ? read : found
    const texts = used.map((field) => field.value)
    // 같은 값은 한 번만
    const unique = [...new Set(texts)]
    const value = unique.join(' / ').slice(0, MAX_VALUE)
    const isGuess = Boolean(used.length) && !read.length
    return [name, { value, isGuess }]
  })
  return Object.fromEntries(pairs)
}

/** 채워야 하는데 비어 있는 항목의 이름표 */
export function missingLabels(values) {
  const missing = FIELDS.filter(({ name }) => {
    const isEmpty = !values[name].value.trim()
    return REQUIRED.includes(name) && isEmpty
  })
  return missing.map((field) => field.label)
}

/** 확인한 항목으로 보낼 질문을 만든다. 품명·재질·용도가 모두 비면 빈 글. */
export function composeQuestion(values) {
  const filled = FIELDS.filter(({ name }) => values[name].value.trim())
  const lines = filled.map(({ name, label }) => {
    const text = values[name].value.trim()
    const mark = values[name].isGuess ? ' (사진으로 추정)' : ''
    return `${label}: ${text}${mark}`
  })
  const hasSubject = ['productName', 'material', 'use'].some((name) => values[name].value.trim())
  // 세율은 질문에서 물어야 조회되므로 함께 묻는다.
  return hasSubject
    ? `${lines.join('\n')}\n위 물품을 수입하려고 해요. HS 코드와 관세율을 알려주세요.`
    : ''
}
