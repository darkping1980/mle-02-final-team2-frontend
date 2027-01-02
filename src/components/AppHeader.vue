<script setup>
// 머리글. 로그인하면 내 메뉴·이름·로그아웃, 아니면 로그인 버튼을 보인다.
import GoogleLoginButton from '@/components/GoogleLoginButton.vue'
import { useAuth } from '@/composables/useAuth'
import { useMenus } from '@/composables/useMenus'

// currentUser: 로그인한 회원 정보(없으면 null). logout: 저장한 로그인을 지운다.
const { currentUser, logout } = useAuth()
// menus: 권한에 따라 서버가 준 메뉴. 못 받으면 비어 있고 로그인·로그아웃은 그대로 보인다.
const { menus } = useMenus()
</script>

<template>
  <header class="header">
    <router-link to="/main" class="logo">MLE 2기 2팀</router-link>
    <!-- 로그인했으면 이름과 로그아웃, 아니면 로그인 버튼 -->
    <div v-if="currentUser" class="user">
      <!-- 권한이 있는 메뉴만 온다. -->
      <nav v-if="menus.length" class="menu">
        <router-link v-for="menu in menus" :key="menu.menuId" :to="menu.menuUrl">
          {{ menu.menuNm }}
        </router-link>
      </nav>
      <span>{{ currentUser.mbrNm || currentUser.eml }}</span>
      <button type="button" class="btn" @click="logout">로그아웃</button>
    </div>
    <GoogleLoginButton v-else />
  </header>
</template>

<style scoped lang="scss" src="./AppHeader.scss"></style>
