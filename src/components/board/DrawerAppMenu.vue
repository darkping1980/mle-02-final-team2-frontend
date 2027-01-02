<script setup>
// 좁은 화면의 게시판에서는 앱 머리글이 없어, 페이지 목록 창 아래에 앱 메뉴를 둔다.
// 게시판 묶음은 위의 게시판 전환이 대신하므로 뺀다.
import { computed } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { useMenus } from '@/composables/useMenus'

const { currentUser, logout } = useAuth()
const { menus } = useMenus()

// 누를 수 있는 메뉴만 한 층으로 편다.
const links = computed(() => {
  const all = menus.value.flatMap((menu) => (menu.menuUrl ? [menu] : menu.children))
  return all.filter((menu) => !menu.menuUrl.startsWith('/board'))
})
const userName = computed(() => currentUser.value?.mbrNm || currentUser.value?.eml || '')
</script>

<template>
  <nav class="app-menu" aria-label="앱 메뉴">
    <router-link v-for="menu in links" :key="menu.menuId" :to="menu.menuUrl">
      {{ menu.menuNm }}
    </router-link>
    <div class="user">
      <span>{{ userName }}</span>
      <button type="button" class="btn" @click="logout">로그아웃</button>
    </div>
  </nav>
</template>

<style scoped lang="scss" src="./DrawerAppMenu.scss"></style>
