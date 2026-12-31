<script setup>
import { onMounted } from 'vue'
import AskPanel from '@/components/AskPanel.vue'
import { useAppStore } from '@/stores/app'

const app = useAppStore()
onMounted(() => app.checkBackend())
</script>

<template>
  <section class="home">
    <h1>MLE 2기 최종 프로젝트 2팀</h1>
    <p>공통 뼈대가 준비됐습니다. 주제가 정해지면 화면을 추가합니다.</p>
    <p class="status">백엔드 상태: <strong>{{ app.backendStatus }}</strong></p>
    <AskPanel />
  </section>
</template>

<style scoped lang="scss" src="./MainView.scss"></style>
