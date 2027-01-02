// 게시판 첨부의 제한과 본문 그림 주소 판정. 실제 차단은 backend 가 한다.

// backend(BoardAttachService, AttachType)와 같은 값이다.
export const MAX_FILE_BYTES = 10 * 1024 * 1024
const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'webp']
const FILE_EXTENSIONS = [
  'pdf',
  'xlsx',
  'xls',
  'docx',
  'doc',
  'pptx',
  'ppt',
  'hwp',
  'hwpx',
  'txt',
  'csv',
  'zip',
]
/** 파일 고르기 창에 보여 줄 확장자 */
export const ACCEPT = [...IMAGE_EXTENSIONS, ...FILE_EXTENSIONS].map((ext) => `.${ext}`).join(',')

const extensionOf = (name) => (name.includes('.') ? name.split('.').pop().toLowerCase() : '')

/** 본문에 그림으로 넣는 파일인지 */
export const isImageName = (name) => IMAGE_EXTENSIONS.includes(extensionOf(name))

/** 올릴 수 없으면 안내 문구, 올릴 수 있으면 빈 문자열 */
export function fileError(file) {
  const extension = extensionOf(file.name)
  if (![...IMAGE_EXTENSIONS, ...FILE_EXTENSIONS].includes(extension)) {
    return `'${file.name}' 은(는) 올릴 수 없는 형식입니다.`
  }
  if (file.size === 0) return `'${file.name}' 은(는) 빈 파일입니다.`
  if (file.size > MAX_FILE_BYTES) return `'${file.name}' 은(는) 10MB 를 넘습니다.`
  return ''
}

/** 본문에 넣는 그림 주소. 버킷 주소가 아니라 backend API 경로다. */
export const attachPath = (boardId, pageId, attachNo) =>
  `/api/boards/${boardId}/pages/${pageId}/attachments/${attachNo}`

/** 첨부 API 경로인지. 외부 그림과 data 주소는 그리지 않는다. */
export const isAttachSrc = (src) =>
  /^\/api\/boards\/[A-Za-z0-9_]+\/pages\/[A-Za-z0-9_]+\/attachments\/\d+$/.test(src ?? '')

/** 바이트를 읽기 좋은 크기로 */
export function formatSize(bytes) {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}KB`
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`
}
