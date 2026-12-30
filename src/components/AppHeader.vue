<script setup>
import { useAuth } from '@/composables/useAuth'
import { isSupabaseConfigured } from '@/supabase'

const { currentUser, loginWithGoogle, logout } = useAuth()
</script>

<template>
  <header class="header">
    <router-link to="/main" class="logo">MLE 2기 2팀</router-link>
    <div v-if="currentUser" class="user">
      <span>{{ currentUser.user_metadata?.full_name || currentUser.email }}</span>
      <button type="button" @click="logout">로그아웃</button>
    </div>
    <button
      v-else
      type="button"
      :disabled="!isSupabaseConfigured"
      :title="
        isSupabaseConfigured ? '' : '.env.local 에 Supabase 값을 설정하면 사용할 수 있습니다.'
      "
      @click="loginWithGoogle"
    >
      Google로 로그인
    </button>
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

button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
