<!-- 전체 틀: 머리글, 본문(승인 대기·거절이면 안내, 아니면 라우트 화면), 바닥글 -->
<template>
  <div class="app-wrapper">
    <AppHeader />
    <main class="content">
      <ApprovalNotice v-if="isBlocked(currentUser)" />
      <router-view v-else />
    </main>
    <AppFooter />
  </div>
</template>

<script setup>
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import ApprovalNotice from './components/ApprovalNotice.vue'
import { onMounted } from 'vue'
import { useAuth } from './composables/useAuth'
import { isBlocked } from './auth/member'

const { currentUser, refreshMember } = useAuth()

// 새로 고침했을 때 그사이 바뀐 승인 상태를 반영한다. 실패하면 저장된 값을 그대로 쓴다.
onMounted(() => refreshMember().catch(() => {}))
</script>

<style scoped>
.app-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.content {
  flex: 1;
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
  padding: 40px;
}

/* 모바일 여백 */
@media (max-width: 768px) {
  .content {
    padding: 20px 15px;
  }
}
</style>
