// 게시판 본문의 크기 제한과 파일 붙여넣기 판정.

// backend(BoardService)의 본문 글자 수 제한과 같은 값이다.
export const MAX_CONTENT_LENGTH = 200_000
// 운영 서버 앞단(nginx)의 기본 본문 한도 1MB 안쪽으로 보낸다.
export const MAX_BODY_BYTES = 900 * 1024

/** 저장 요청이 너무 크면 안내 문구, 아니면 빈 문자열 */
export function sizeError(body) {
  const bytes = new TextEncoder().encode(JSON.stringify(body)).length
  if (body.contentTxt.length <= MAX_CONTENT_LENGTH && bytes <= MAX_BODY_BYTES) return ''
  return '본문이 너무 커서 저장할 수 없습니다. 내용을 줄이거나 하위 페이지로 나눠 주세요.'
}

/**
 * 붙여넣기·끌어놓기에 글 없이 파일만 있는지. Word 처럼 글과 그림이 함께 오면 글은 받는다.
 */
export function isFileOnly(data) {
  return Boolean(data?.files?.length) && !data.types.includes('text/plain')
}
