<script setup>
// 머리글. 로그인하면 내 메뉴·이름·로그아웃, 아니면 로그인 버튼을 보인다.
// 좁은 화면에서는 메뉴와 이름이 옆 메뉴(HeaderDrawer)로 들어간다.
import { computed } from 'vue'
import GoogleLoginButton from '@/components/GoogleLoginButton.vue'
import HeaderDrawer from '@/components/header/HeaderDrawer.vue'
import HeaderNav from '@/components/header/HeaderNav.vue'
import { useAuth } from '@/composables/useAuth'
import { useMenus } from '@/composables/useMenus'

// currentUser: 로그인한 회원 정보(없으면 null). logout: 저장한 로그인을 지운다.
const { currentUser, logout } = useAuth()
// menus: 권한에 따라 서버가 준 메뉴. 못 받으면 비어 있고 로그인·로그아웃은 그대로 보인다.
const { menus } = useMenus()
const userName = computed(() => currentUser.value?.mbrNm || currentUser.value?.eml || '')
</script>

<template>
  <header class="header">
    <router-link to="/main" class="logo">MLE 2기 2팀</router-link>
    <!-- 로그인했으면 메뉴·이름·로그아웃, 아니면 로그인 버튼 -->
    <template v-if="currentUser">
      <HeaderNav v-if="menus.length" class="wide" :menus="menus" />
      <div class="user">
        <span class="name wide">{{ userName }}</span>
        <button type="button" class="btn" @click="logout">로그아웃</button>
        <HeaderDrawer v-if="menus.length" class="narrow" :menus="menus" :user-name="userName" />
      </div>
    </template>
    <div v-else class="user">
      <GoogleLoginButton />
    </div>
  </header>
</template>

<style scoped lang="scss" src="./AppHeader.scss"></style>
