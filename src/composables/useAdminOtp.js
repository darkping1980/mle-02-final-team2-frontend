// 관리자 OTP 화면의 상태와 흐름: 미등록이면 QR 등록 → 복구 코드 저장, 등록했으면 코드 확인.
import QRCode from 'qrcode'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getOtpStatus, setupOtp, submitOtp } from '@/api/admin'
import { saveSession } from '@/auth/tokenStore'

/**
 * OTP 단계와 입력값을 돌려준다. focusInput 은 코드 입력 칸에 커서를 두는 화면의 함수.
 * 부르는 API: GET /api/admin/otp, POST /api/admin/otp/setup·confirm·verify
 */
export function useAdminOtp(focusInput) {
  const router = useRouter()
  // 서버의 등록 상태와 사용자의 입력에 따라 아래 값들이 바뀐다.
  const step = ref('loading') // loading, setup, verify, codes, error
  const qrImage = ref('')
  const secret = ref('')
  const code = ref('')
  const recoveryCodes = ref([])
  const saved = ref(false)
  const busy = ref(false)
  const errorMessage = ref('')

  // title: 화면 제목. step 이 바뀌면 다시 계산된다. goMembers: 회원 관리로 이동
  const title = computed(() => (step.value === 'setup' ? 'OTP 등록' : 'OTP 확인'))
  const goMembers = () => router.replace({ name: 'AdminMembers' })

  // 등록 여부를 확인해 첫 단계를 정한다. 이미 확인한 토큰이면 회원 관리로 보낸다.
  async function start() {
    step.value = 'loading'
    errorMessage.value = ''
    try {
      const status = await getOtpStatus()
      if (status.verified) return goMembers()
      if (status.registered) {
        step.value = 'verify'
      } else {
        const setup = await setupOtp()
        // QR 은 브라우저에서 그린다. 비밀키를 외부 서비스로 보내지 않는다.
        qrImage.value = await QRCode.toDataURL(setup.otpauthUri, { width: 200, margin: 1 })
        secret.value = setup.secret
        step.value = 'setup'
      }
      focusInput()
    } catch (error) {
      errorMessage.value = error.message
      step.value = 'error'
    }
  }

  // 코드를 보낸다. 등록 중이면 복구 코드를 보이고, 확인이면 회원 관리로 간다.
  async function submit() {
    if (busy.value || !code.value.trim()) return
    busy.value = true
    errorMessage.value = ''
    const action = step.value === 'setup' ? 'confirm' : 'verify'
    try {
      const result = await submitOtp(action, code.value.trim())
      // OTP 를 확인한 새 토큰으로 바꾼다.
      saveSession(result)
      if (action === 'confirm') {
        recoveryCodes.value = result.recoveryCodes
        qrImage.value = secret.value = ''
        step.value = 'codes'
      } else {
        goMembers()
      }
    } catch (error) {
      errorMessage.value = error.message
      focusInput()
    } finally {
      code.value = ''
      busy.value = false
    }
  }

  return {
    step,
    qrImage,
    secret,
    code,
    recoveryCodes,
    saved,
    busy,
    errorMessage,
    title,
    goMembers,
    start,
    submit,
  }
}
