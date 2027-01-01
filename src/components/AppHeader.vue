<script setup>
// 머리글. 로그인하면 이름·로그아웃(관리자는 회원 관리 링크), 아니면 로그인 버튼을 보인다.
import GoogleLoginButton from '@/components/GoogleLoginButton.vue'
import { useAuth } from '@/composables/useAuth'
import { isAdmin } from '@/auth/member'

// currentUser: 로그인한 회원 정보(없으면 null). logout: 저장한 로그인을 지운다.
const { currentUser, logout } = useAuth()
</script>

<template>
  <header class="header">
    <router-link to="/main" class="logo">MLE 2기 2팀</router-link>
    <!-- 로그인했으면 이름과 로그아웃, 아니면 로그인 버튼 -->
    <div v-if="currentUser" class="user">
      <router-link v-if="isAdmin(currentUser)" to="/admin/members">회원 관리</router-link>
      <span>{{ currentUser.mbrNm || currentUser.eml }}</span>
      <button type="button" class="btn" @click="logout">로그아웃</button>
    </div>
    <GoogleLoginButton v-else />
  </header>
</template>

<style scoped lang="scss" src="./AppHeader.scss"></style>
