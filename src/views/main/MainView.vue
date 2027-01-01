<script setup>
// 첫 화면. 백엔드 상태를 보이고 승인 회원에게 질문 창을 연다.
import { onMounted } from 'vue'
import AskPanel from '@/components/AskPanel.vue'
import { isApproved } from '@/auth/member'
import { useAuth } from '@/composables/useAuth'
import { useAppStore } from '@/stores/app'

// app.backendStatus: 백엔드 연결 상태 문구. currentUser: 로그인한 회원 정보
const app = useAppStore()
const { currentUser } = useAuth()
// 화면이 처음 그려진 뒤 백엔드 상태를 한 번 확인한다.
onMounted(() => app.checkBackend())
</script>

<template>
  <section class="home">
    <h1>MLE 2기 최종 프로젝트 2팀</h1>
    <p>공통 뼈대가 준비됐습니다. 주제가 정해지면 화면을 추가합니다.</p>
    <p class="status">백엔드 상태: <strong>{{ app.backendStatus }}</strong></p>
    <!-- 승인된 회원만 질문할 수 있다. 로그아웃하면 대화도 함께 지워진다. -->
    <AskPanel v-if="isApproved(currentUser)" />
    <p v-else class="ask-locked">로그인하고 관리자 승인을 받으면 질문할 수 있습니다.</p>
  </section>
</template>

<style scoped lang="scss" src="./MainView.scss"></style>
