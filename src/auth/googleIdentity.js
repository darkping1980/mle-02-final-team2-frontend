// Google Identity Services(구글 로그인 버튼) 스크립트를 불러온다.
const SCRIPT_URL = 'https://accounts.google.com/gsi/client'

// 불러오는 중이거나 끝난 작업(Promise). 두 번 불러오지 않으려고 보관한다.
let loading = null

// Google Identity Services 스크립트를 한 번만 불러온다. 실패하면 다음 호출에서 다시 시도한다.
export function loadGoogleIdentity() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id)

  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => resolve(window.google.accounts.id)
    script.onerror = () => {
      loading = null
      script.remove()
      reject(new Error('Google 로그인 스크립트를 불러오지 못했습니다.'))
    }
    document.head.appendChild(script)
  })
  return loading
}
