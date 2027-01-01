<script setup>
// 관리자 OTP 화면: 미등록이면 QR 등록 → 복구 코드 저장, 등록했으면 코드 확인. 흐름은 useAdminOtp 가 맡는다.
import { nextTick, onMounted, ref } from 'vue'
import { useAdminOtp } from '@/composables/useAdminOtp'

const input = ref(null)

// 화면을 그린 뒤 코드 입력 칸에 커서를 둔다.
async function focusInput() {
  await nextTick()
  input.value?.focus()
}

const { step, qrImage, secret, code, recoveryCodes, saved, busy, errorMessage, ...otp } =
  useAdminOtp(focusInput)
const { title, goMembers, start, submit } = otp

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
  color: var(--color-error);
}

.secret {
  overflow-wrap: anywhere;
  color: var(--color-text-sub);
  font-size: 0.9rem;
}

form {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--space-2);
}

input:not([type='checkbox']) {
  width: 160px;
  padding: 8px 10px;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  font: inherit;
  letter-spacing: 0.1em;
}

button {
  padding: 8px 16px;
  border: 1px solid var(--color-primary);
  border-radius: 6px;
  background: var(--color-primary);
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
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2);
  list-style: none;
  font-family: monospace;
}

.codes + label {
  display: block;
  margin-bottom: 12px;
}
</style>
