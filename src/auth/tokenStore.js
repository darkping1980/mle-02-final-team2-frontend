// 백엔드가 발급한 인증 토큰 보관소.
// sessionStorage 를 써서 탭을 닫으면 로그아웃되게 한다. 저장 값: { accessToken, expiresAt, member }
// KEY: 저장 이름. listeners: 로그인 상태가 바뀔 때 알려 줄 함수들
const KEY = 'team2.auth'
const listeners = new Set()

// storage: 저장 장소. timer: 만료 시각에 로그아웃하려고 걸어 둔 예약
let storage = globalThis.sessionStorage
let timer = null

// 테스트에서 저장소를 바꿔 끼운다.
export function useStorage(next) {
  storage = next
}

/** 만료되지 않은 로그인 정보. 없거나 만료됐으면 null. */
// 로그인 상태가 필요할 때마다 읽는다.
export function getSession(now = Date.now()) {
  try {
    const saved = storage?.getItem(KEY) ?? 'null'
    const session = JSON.parse(saved)
    if (session?.accessToken && session.expiresAt > now) return session
  } catch {
    // 읽을 수 없는 값은 로그인하지 않은 것으로 본다.
  }
  return null
}

/** 로그인 응답을 저장하고 구독자에게 알린다. expiresIn(초)은 만료 시각(밀리초)으로 바꾼다. */
// 로그인하거나 OTP 를 확인해 새 토큰을 받으면 실행된다.
export function saveSession({ accessToken, expiresIn, member }) {
  const session = { accessToken, expiresAt: Date.now() + expiresIn * 1000, member }
  storage.setItem(KEY, JSON.stringify(session))
  notify()
}

/** 로그인 회원 정보만 바꾼다. 요청하는 동안 로그인이 바뀌었으면 무시한다. */
export function updateMember(accessToken, member) {
  const session = getSession()
  if (session?.accessToken !== accessToken) return
  storage.setItem(KEY, JSON.stringify({ ...session, member }))
  notify()
}

/** 백엔드 요청에 붙일 Authorization 값. 로그인하지 않았으면 null. */
export function authorizationHeader() {
  const session = getSession()
  return session ? `Bearer ${session.accessToken}` : null
}

/** 로그아웃. 저장 값을 지우고 구독자에게 알린다. */
// 로그아웃 버튼, 만료, 서버의 401 응답에서 실행된다.
export function clearSession() {
  storage?.removeItem(KEY)
  notify()
}

/** 로그인·로그아웃·만료를 알려 준다. 등록 즉시 현재 상태를 한 번 전달한다. */
export function onSessionChange(listener) {
  listeners.add(listener)
  listener(getSession())
  scheduleExpiry()
  return () => listeners.delete(listener)
}

/** 현재 상태를 전달하고 만료 타이머를 다시 잡는다. */
function notify() {
  const session = getSession()
  listeners.forEach((listener) => listener(session))
  scheduleExpiry()
}

// 화면을 그대로 두어도 만료 시각에 로그아웃되게 한다.
function scheduleExpiry() {
  clearTimeout(timer)
  const session = getSession()
  if (session && listeners.size) timer = setTimeout(clearSession, session.expiresAt - Date.now())
}
