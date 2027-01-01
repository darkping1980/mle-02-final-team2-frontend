<script setup>
// 머리글. 로그인하면 이름·로그아웃(관리자는 회원 관리 링크), 아니면 로그인 버튼을 보인다.
import GoogleLoginButton from '@/components/GoogleLoginButton.vue'
import { useAuth } from '@/composables/useAuth'
import { isAdmin } from '@/auth/member'

const { currentUser, logout } = useAuth()
</script>

<template>
  <header class="header">
    <router-link to="/main" class="logo">MLE 2기 2팀</router-link>
    <div v-if="currentUser" class="user">
      <router-link v-if="isAdmin(currentUser)" to="/admin/members">회원 관리</router-link>
      <span>{{ currentUser.mbrNm || currentUser.eml }}</span>
      <button type="button" @click="logout">로그아웃</button>
    </div>
    <GoogleLoginButton v-else />
  </header>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 40px;
  background: #fff;
  border-bottom: 2px solid #e0e7ff;
}

.logo {
  font-size: 1.2rem;
  font-weight: bold;
  color: #1e293b;
  text-decoration: none;
}

.user {
  display: flex;
  align-items: center;
  gap: 12px;
}

button {
  padding: 8px 16px;
  border: 1px solid #dadce0;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
}
</style>
