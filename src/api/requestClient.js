// 화면의 모든 서버 요청이 지나는 곳. api 폴더의 함수들이 가져다 쓰고, 화면에서는 직접 부르지 않는다.
import { authorizationHeader, clearSession } from '@/auth/tokenStore'
import { toApiError, unwrapData } from './apiEnvelope'

// 백엔드·외부 API 를 부르는 공통 통신 객체. 백엔드 요청에만 인증 헤더를 붙인다.
const BASE_URL = import.meta.env.VITE_API_BASE_URL

// 우리 백엔드의 전체 주소. 다른 사이트로 토큰이 나갈 수 있는 주소는 거절한다.
function backendUrl(endpoint) {
  if (
    !BASE_URL ||
    typeof endpoint !== 'string' ||
    !endpoint.startsWith('/') ||
    endpoint.startsWith('//')
  ) {
    throw new Error('유효하지 않은 백엔드 요청입니다.')
  }
  const base = new URL(BASE_URL, window.location.origin)
  const target = new URL(`${BASE_URL}${endpoint}`, window.location.origin)
  if (
    !['http:', 'https:'].includes(base.protocol) ||
    base.username ||
    base.password ||
    target.origin !== base.origin
  ) {
    throw new Error('신뢰할 수 없는 백엔드 요청입니다.')
  }
  return target.href
}

// 파일 올리기. fetch 는 보낸 양을 알려 주지 않아 XMLHttpRequest 를 쓴다. onProgress(0~100)
function uploadWithProgress(endpoint, blob, { headers = {}, onProgress } = {}) {
  const url = backendUrl(endpoint)
  const authorization = authorizationHeader()
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', url)
    Object.entries({ ...headers, 'Content-Type': blob.type }).forEach(([name, value]) =>
      xhr.setRequestHeader(name, value),
    )
    if (authorization) xhr.setRequestHeader('Authorization', authorization)
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100))
    }
    xhr.onload = () => {
      if (xhr.status === 401 && authorization) clearSession()
      let body = null
      try {
        body = JSON.parse(xhr.responseText)
      } catch {
        // JSON 이 아닌 오류 화면(앞단의 413 등)은 일반 안내로 바꾼다.
      }
      if (xhr.status >= 200 && xhr.status < 300 && body) resolve(unwrapData(body))
      else reject(toApiError(body))
    }
    xhr.onerror = () => reject(new Error('파일을 올리지 못했습니다. 연결을 확인하세요.'))
    xhr.send(blob)
  })
}

/**
 * [1. 순수 공통 엔진 (Core Fetch Engine)]
 */
async function baseFetch(endpoint, options = {}) {
  // ==========================================
  // 1. 요청 옵션 분리하기 (구조 분해 할당)
  // ==========================================
  // 사용자가 넘긴 옵션 중에서 우리가 '특별히 가공할 것들'만 쏙쏙 빼냅니다.
  // ...fetchOptions에는 method('GET', 'POST'), body(보낼 데이터) 등 나머지가 담깁니다.
  const {
    raw = false, // true면 데이터를 안 까보고 응답 객체 통째로 반환
    isExternal = false, // true면 우리 서버(BASE_URL) 안 거치고 외부 주소로 바로 쏨
    headers = {}, // 추가할 커스텀 헤더
    params, // 주소 뒤에 ?id=1 같이 붙일 파라미터들
    ...fetchOptions
  } = options

  // ==========================================
  // 2. 신뢰할 수 있는 백엔드 요청에만 인증 헤더를 추가한다.
  const requestHeaders = new Headers(headers)
  requestHeaders.delete('Authorization')
  let targetUrl = endpoint

  if (!isExternal) {
    targetUrl = backendUrl(endpoint)
    const authorization = authorizationHeader()
    if (authorization) requestHeaders.set('Authorization', authorization)
  }

  // 3. 주소 뒤에 쿼리 문자열을 붙인다.
  // 만약 params(예: { page: 1, search: '안녕' })가 전달되었다면?
  if (params && typeof params === 'object') {
    const searchParams = new URLSearchParams()

    // 값이 비어있지 않은(null, undefined, 빈문자열 제외) 것만 골라서 조립합니다.
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value)
      }
    })

    // 조립된 결과("page=1&search=안녕")를 주소 맨 뒤에 합쳐줍니다.
    const queryString = searchParams.toString()
    if (queryString) {
      targetUrl += (targetUrl.includes('?') ? '&' : '?') + queryString
    }
  }

  // ==========================================
  // 4. 진짜 서버로 통신(fetch) 보내기
  // ==========================================
  const response = await fetch(targetUrl, {
    ...fetchOptions, // method, body 등 원래 있던 옵션들
    headers: requestHeaders,
    ...(!isExternal ? { redirect: 'error' } : {}),
  })

  // ==========================================
  // 5. 결과물 처리 및 에러 잡기
  // ==========================================
  // 백엔드가 토큰을 거부했으면(만료 등) 저장된 로그인 정보를 버린다.
  if (!isExternal && response.status === 401 && requestHeaders.has('Authorization')) clearSession()

  // raw 모드면 JSON 변환 안 하고 그냥 응답을 던져줍니다. (파일 다운로드 등에 쓰임)
  if (raw) return response

  // 상태 코드가 200번대(성공)가 아니라면 에러를 터뜨립니다.
  if (!response.ok) {
    throw toApiError(await response.json().catch(() => null))
  }

  // 본문이 없는 응답(204 등)은 null. 우리 백엔드의 공통 응답 틀은 data 만 꺼내고, 외부 응답은 그대로 반환합니다.
  const text = await response.text()
  if (!text) return null
  const body = JSON.parse(text)
  return isExternal ? body : unwrapData(body)
}

/**
 * [2. 요청 가공 헬퍼 (Request Transformer)]
 */
// post·put 을 부를 때마다 보낼 본문의 종류(FormData, 파일, JSON)에 맞게 헤더와 본문을 만든다.
function prepareOptions(body, options = {}) {
  const headers = { ...options.headers }

  // A. FormData 전송인 경우
  if (body instanceof FormData) {
    delete headers['Content-Type']
    delete headers['content-type']
    return { ...options, headers, body }
  }

  // 파일 하나를 그대로 보내는 경우 (사진)
  if (body instanceof Blob) {
    return { ...options, headers: { ...headers, 'Content-Type': body.type }, body }
  }

  // B. 일반 JSON 전송인 경우
  if (
    headers['Content-Type']?.includes('multipart/form-data') ||
    headers['content-type']?.includes('multipart/form-data')
  ) {
    delete headers['Content-Type']
    delete headers['content-type']
  }

  headers['Content-Type'] = headers['Content-Type'] || 'application/json'

  return {
    ...options,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  }
}

// [3. 외부 공개용 requestClient 객체]
// get·post·put·delete 는 우리 백엔드용, external 은 외부 주소용이다.
const requestClient = {
  upload: uploadWithProgress,

  get: (endpoint, options = {}) => baseFetch(endpoint, { ...options, method: 'GET' }),

  post: (endpoint, body, options = {}) =>
    baseFetch(endpoint, { ...prepareOptions(body, options), method: 'POST' }),

  put: (endpoint, body, options = {}) =>
    baseFetch(endpoint, { ...prepareOptions(body, options), method: 'PUT' }),

  delete: (endpoint, options = {}) => baseFetch(endpoint, { ...options, method: 'DELETE' }),

  raw: {
    get: (endpoint, options = {}) => baseFetch(endpoint, { ...options, raw: true, method: 'GET' }),

    post: (endpoint, body, options = {}) =>
      baseFetch(endpoint, { ...prepareOptions(body, options), raw: true, method: 'POST' }),

    put: (endpoint, body, options = {}) =>
      baseFetch(endpoint, { ...prepareOptions(body, options), raw: true, method: 'PUT' }),

    delete: (endpoint, options = {}) =>
      baseFetch(endpoint, { ...options, raw: true, method: 'DELETE' }),
  },

  external: {
    get: (url, options = {}) => baseFetch(url, { ...options, isExternal: true, method: 'GET' }),

    post: (url, body, options = {}) =>
      baseFetch(url, { ...prepareOptions(body, options), isExternal: true, method: 'POST' }),

    raw: {
      get: (url, options = {}) =>
        baseFetch(url, { ...options, isExternal: true, raw: true, method: 'GET' }),

      post: (url, body, options = {}) =>
        baseFetch(url, {
          ...prepareOptions(body, options),
          isExternal: true,
          raw: true,
          method: 'POST',
        }),
    },
  },
}

export default requestClient
