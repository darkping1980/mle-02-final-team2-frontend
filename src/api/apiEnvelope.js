// 백엔드 응답 해석. 공통 응답 틀 { requestId, status, data, error } 과 이전 형식을 모두 읽는다.
// 이전 형식: 성공은 데이터 그대로, 오류는 { code, message }.

// 서버가 문구를 주지 않았을 때 쓴다.
const DEFAULT_MESSAGE = '요청 처리에 실패했습니다.'

/** 공통 응답 틀인지 확인한다. status 값까지 봐야 { status: 'UP' } 같은 응답과 구분된다. */
export function isEnvelope(body) {
  return (
    typeof body?.requestId === 'string' && (body.status === 'SUCCESS' || body.status === 'ERROR')
  )
}

/** 성공 응답에서 화면이 쓸 데이터를 꺼낸다. */
// 모든 백엔드 응답이 여기를 지난다(requestClient).
export function unwrapData(body) {
  if (!isEnvelope(body)) return body
  if (body.status === 'ERROR') throw toApiError(body)
  return body.data ?? null
}

/** 오류 응답을 Error 로 바꾼다. code 와 requestId 는 있을 때만 값이 있다. */
export function toApiError(body) {
  const detail = isEnvelope(body) ? body.error : body
  const message =
    detail?.message || (typeof detail?.error === 'string' && detail.error) || DEFAULT_MESSAGE
  const error = new Error(message)
  error.code = detail?.code
  error.requestId = body?.requestId
  return error
}
