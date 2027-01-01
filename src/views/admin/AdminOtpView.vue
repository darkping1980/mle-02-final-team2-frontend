<script setup>
import QRCode from 'qrcode'
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { saveSession } from '@/auth/tokenStore'
import requestClient from '@/composables/requestClient'

// 관리자 OTP: 미등록이면 QR 등록 → 복구 코드 저장, 등록했으면 코드 확인.
const router = useRouter()
const step = ref('loading') // loading, setup, verify, codes, error
const qrImage = ref('')
const secret = ref('')
const code = ref('')
const recoveryCodes = ref([])
const saved = ref(false)
const busy = ref(false)
const errorMessage = ref('')
const input = ref(null)

const title = computed(() => (step.value === 'setup' ? 'OTP 등록' : 'OTP 확인'))
const goMembers = () => router.replace({ name: 'AdminMembers' })

// 화면을 그린 뒤 코드 입력 칸에 커서를 둔다.
async function focusInput() {
  await nextTick()
  input.value?.focus()
}

// 등록 여부를 확인해 첫 단계를 정한다. 이미 확인한 토큰이면 회원 관리로 보낸다.
async function start() {
  step.value = 'loading'
  errorMessage.value = ''
  try {
    const status = await requestClient.get('/api/admin/otp')
    if (status.verified) return goMembers()
    if (status.registered) {
      step.value = 'verify'
    } else {
      const setup = await requestClient.post('/api/admin/otp/setup')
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
    const result = await requestClient.post(`/api/admin/otp/${action}`, { code: code.value.trim() })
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

onMounted(start)
</script>

<template>
  <section class="otp">
    <h1>{{ title }}</h1>
    <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>

    <p v-if="step === 'loading'">확인하고 있습니다.</p>
    <button v-else-if="step === 'error'" type="button" @click="start">다시 시도</button>

    <template v-else-if="step === 'codes'">
      <p>
        휴대폰을 잃었을 때 쓰는 복구 코드입니다. 지금 한 번만 보여 드립니다. 안전한 곳에 저장해
        주세요.
      </p>
      <ul class="codes">
        <li v-for="item in recoveryCodes" :key="item">{{ item }}</li>
      </ul>
      <label><input v-model="saved" type="checkbox" /> 복구 코드를 저장했습니다.</label>
      <button type="button" :disabled="!saved" @click="goMembers">회원 관리로 이동</button>
    </template>

    <template v-else>
      <template v-if="step === 'setup'">
        <p>인증 앱(Google Authenticator 등)으로 QR 을 찍고, 앱에 나온 6자리를 입력하세요.</p>
        <img :src="qrImage" alt="OTP 등록 QR 코드" width="200" height="200" />
        <p class="secret">
          QR 을 찍을 수 없으면 직접 입력: <code>{{ secret }}</code>
        </p>
      </template>
      <p v-else>인증 앱의 6자리 코드를 입력하세요. 휴대폰이 없으면 복구 코드를 입력하세요.</p>

      <form @submit.prevent="submit">
        <label for="otp-code">코드</label>
        <input
          id="otp-code"
          ref="input"
          v-model="code"
          autocomplete="one-time-code"
          maxlength="20"
        />
        <button type="submit" :disabled="busy || !code.trim()">확인</button>
      </form>
    </template>
  </section>
</template>

<style scoped>
.otp {
  max-width: 420px;
  margin: 0 auto;
  text-align: center;
}

.error {
  color: #b91c1c;
}

.secret {
  overflow-wrap: anywhere;
  color: #475569;
  font-size: 0.9rem;
}

form {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
}

input:not([type='checkbox']) {
  width: 160px;
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font: inherit;
  letter-spacing: 0.1em;
}

button {
  padding: 8px 16px;
  border: 1px solid #4338ca;
  border-radius: 6px;
  background: #4338ca;
  color: #fff;
  font: inherit;
  cursor: pointer;
}

button:disabled {
  opacity: 0.5;
  cursor: default;
}

/* 복구 코드 목록 */
.codes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  list-style: none;
  font-family: monospace;
}

.codes + label {
  display: block;
  margin-bottom: 12px;
}
</style>
