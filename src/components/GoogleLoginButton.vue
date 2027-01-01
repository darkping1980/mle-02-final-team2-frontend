<script setup>
// 머리글의 구글 로그인 버튼. 설정값이 없으면 비활성 버튼을 보인다.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { loadGoogleIdentity } from '@/auth/googleIdentity'
import { useAuth } from '@/composables/useAuth'

// 클라이언트 ID 는 공개 값이다. 보안 비밀(client secret)은 프론트에 두지 않는다.
const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
const isConfigured = Boolean(clientId && import.meta.env.VITE_API_BASE_URL)
const { login } = useAuth()

// container: 구글이 버튼을 그려 넣는 빈 칸
// errorMessage: 실패 문구. 로그인을 다시 시도하면 비운다.
const container = ref(null)
const errorMessage = ref('')
const pending = ref(false) // 구글 인증 뒤 백엔드 응답을 기다리는 중
// 버튼 스크립트를 받는 동안 화면에서 사라졌는지. 사라졌으면 그리지 않는다.
let unmounted = false

// 구글 스크립트를 받아 container 에 버튼을 그린다. 화면이 처음 그려질 때 실행된다.
async function renderButton() {
  try {
    const google = await loadGoogleIdentity()
    if (unmounted) return
    google.initialize({
      client_id: clientId,
      use_fedcm_for_button: true,
      callback: ({ credential }) => signIn(credential),
    })
    container.value.replaceChildren()
    google.renderButton(container.value, { type: 'standard', text: 'signin_with', locale: 'ko' })
  } catch (error) {
    console.error('로그인 오류:', error.message)
    errorMessage.value = 'Google 로그인을 불러오지 못했습니다. 새로 고침해 주세요.'
  }
}

// 사용자가 구글 계정을 고르면 실행된다. 받은 ID 토큰으로 로그인하고, 처리 중에는 다시 보내지 않는다.
async function signIn(idToken) {
  if (pending.value) return
  errorMessage.value = ''
  pending.value = true
  try {
    await login(idToken) // 화면 갱신은 useAuth 의 currentUser 가 처리한다.
  } catch (error) {
    console.error('로그인 오류:', error.message)
    errorMessage.value = '로그인하지 못했습니다. 다시 시도해 주세요.'
  } finally {
    pending.value = false
  }
}

// 화면이 처음 그려진 뒤 한 번. 설정값이 있을 때만 구글 버튼을 그린다.
onMounted(() => {
  if (isConfigured) renderButton()
})

// 화면에서 사라지기 직전에 표시해 둔다.
onBeforeUnmount(() => {
  unmounted = true
})
</script>

<template>
  <div class="google-login">
    <!-- 실패 문구와 '로그인 중' 표시는 해당할 때만 보인다. -->
    <span v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</span>
    <span v-if="pending" class="pending" role="status">로그인 중…</span>
    <!-- 그려 둔 Google 버튼을 버리지 않도록 숨기기만 한다. -->
    <div v-if="isConfigured" v-show="!pending" ref="container" class="button-slot"></div>
    <button
      v-else
      type="button"
      class="btn"
      disabled
      title=".env.local 에 백엔드 주소와 Google 클라이언트 ID 를 설정하면 사용할 수 있습니다."
    >
      Google로 로그인
    </button>
  </div>
</template>

<style scoped lang="scss" src="./GoogleLoginButton.scss"></style>
