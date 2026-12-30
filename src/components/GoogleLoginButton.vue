<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { loadGoogleIdentity } from '@/auth/googleIdentity'
import { createNonce } from '@/auth/nonce'
import { supabase, isSupabaseConfigured } from '@/supabase'

// 클라이언트 ID 는 공개 값이다. 보안 비밀(client secret)은 프론트에 두지 않는다.
const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
const isConfigured = Boolean(isSupabaseConfigured && clientId)

const container = ref(null)
const errorMessage = ref('')
let unmounted = false

// 로그인 시도마다 새 nonce 로 초기화하고 Google 버튼을 그린다.
async function renderButton() {
  try {
    const [google, nonce] = await Promise.all([loadGoogleIdentity(), createNonce()])
    if (unmounted) return
    google.initialize({
      client_id: clientId,
      nonce: nonce.hashed,
      use_fedcm_for_button: true,
      callback: ({ credential }) => signIn(credential, nonce.raw),
    })
    container.value.replaceChildren()
    google.renderButton(container.value, { type: 'standard', text: 'signin_with', locale: 'ko' })
  } catch (error) {
    console.error('로그인 오류:', error.message)
    errorMessage.value = 'Google 로그인을 불러오지 못했습니다. 새로 고침해 주세요.'
  }
}

async function signIn(token, nonce) {
  errorMessage.value = ''
  const { error } = await supabase.auth.signInWithIdToken({ provider: 'google', token, nonce })
  if (!error) return // 화면 갱신은 useAuth 의 onAuthStateChange 가 처리한다.
  console.error('로그인 오류:', error.message)
  errorMessage.value = '로그인하지 못했습니다. 다시 시도해 주세요.'
  await renderButton()
}

onMounted(() => {
  if (isConfigured) renderButton()
})

onBeforeUnmount(() => {
  unmounted = true
})
</script>

<template>
  <div class="google-login">
    <span v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</span>
    <div v-if="isConfigured" ref="container" class="button-slot"></div>
    <button
      v-else
      type="button"
      disabled
      title=".env.local 에 Supabase 값과 Google 클라이언트 ID 를 설정하면 사용할 수 있습니다."
    >
      Google로 로그인
    </button>
  </div>
</template>

<style scoped>
.google-login {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* 버튼을 불러오는 동안 헤더 높이가 흔들리지 않게 자리를 잡아 둔다. */
.button-slot {
  min-height: 40px;
}

.error {
  color: #b91c1c;
  font-size: 0.9rem;
}

button {
  padding: 8px 16px;
  border: 1px solid #dadce0;
  border-radius: 4px;
  background: #fff;
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
