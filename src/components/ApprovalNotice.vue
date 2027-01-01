<script setup>
// 승인 대기·거절 회원에게 본문 대신 보이는 안내. '상태 다시 확인'은 GET /api/auth/me 를 부른다.
import { ref } from 'vue'
import { useAuth } from '@/composables/useAuth'

// currentUser: 로그인한 회원 정보. refreshMember: 서버에서 다시 받아 currentUser 를 바꾼다.
const { currentUser, refreshMember } = useAuth()
// checking: 상태를 다시 읽는 중인지. 그동안 버튼을 잠근다.
// failed: 실패 문구. 다시 누르면 비운다.
const checking = ref(false)
const failed = ref('')

// '상태 다시 확인' 버튼을 누르면 실행된다. 승인 상태를 서버에서 다시 읽고, 실패하면 문구를 보인다.
async function check() {
  checking.value = true
  failed.value = ''
  try {
    await refreshMember()
  } catch (error) {
    failed.value = error.message
  } finally {
    checking.value = false
  }
}
</script>

<template>
  <section class="notice">
    <!-- 거절이면 거절 안내, 그 밖에는 대기 안내. 승인되면 이 컴포넌트 자체가 사라진다. -->
    <template v-if="currentUser?.aprvStatusCd === 'REJECTED'">
      <h1>가입이 승인되지 않았습니다</h1>
      <p>이용하려면 관리자에게 문의해 주세요.</p>
    </template>
    <template v-else>
      <h1>승인 대기 중입니다</h1>
      <p>관리자가 승인하면 서비스를 이용할 수 있습니다.</p>
    </template>
    <button type="button" class="btn" :disabled="checking" @click="check">상태 다시 확인</button>
    <p v-if="failed" role="alert">{{ failed }}</p>
  </section>
</template>

<style scoped lang="scss" src="./ApprovalNotice.scss"></style>
