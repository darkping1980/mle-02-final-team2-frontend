<script setup>
import { ref } from 'vue'
import { useAuth } from '@/composables/useAuth'

const { currentUser, refreshMember } = useAuth()
const checking = ref(false)
const failed = ref('')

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
    <template v-if="currentUser?.aprvStatusCd === 'REJECTED'">
      <h1>가입이 승인되지 않았습니다</h1>
      <p>이용하려면 관리자에게 문의해 주세요.</p>
    </template>
    <template v-else>
      <h1>승인 대기 중입니다</h1>
      <p>관리자가 승인하면 서비스를 이용할 수 있습니다.</p>
    </template>
    <button type="button" :disabled="checking" @click="check">상태 다시 확인</button>
    <p v-if="failed" role="alert">{{ failed }}</p>
  </section>
</template>

<style scoped>
.notice {
  text-align: center;
  padding: 60px 0;
}

button {
  margin-top: 16px;
  padding: 8px 16px;
  border: 1px solid #dadce0;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
}
</style>
