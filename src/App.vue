<script setup>
// 전체 틀: 머리글, 본문(승인 대기·거절이면 안내, 아니면 라우트 화면), 바닥글
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
import ApprovalNotice from './components/ApprovalNotice.vue'
import { onMounted } from 'vue'
import { useAuth } from './composables/useAuth'
import { isBlocked } from './auth/member'

// currentUser: 로그인한 회원 정보. 로그인·로그아웃하거나 정보를 다시 받으면 바뀐다.
const { currentUser, refreshMember } = useAuth()

// 새로 고침했을 때 그사이 바뀐 승인 상태를 반영한다. 실패하면 저장된 값을 그대로 쓴다.
onMounted(() => refreshMember().catch(() => {}))
</script>

<template>
  <div class="app-wrapper">
    <!-- 머리글과 바닥글은 항상 보이고, 가운데만 바뀐다. -->
    <AppHeader />
    <main class="content">
      <!-- 승인 대기·거절 회원이면 안내, 아니면 지금 주소에 맞는 화면(router-view) -->
      <ApprovalNotice v-if="isBlocked(currentUser)" />
      <router-view v-else />
    </main>
    <AppFooter />
  </div>
</template>

<style scoped lang="scss" src="./App.scss"></style>
