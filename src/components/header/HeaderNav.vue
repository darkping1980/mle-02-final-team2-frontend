<script setup>
// 넓은 화면의 가로 메뉴. 묶음 메뉴는 눌러서 펼치는 목록이다. props: menus(menuTree 결과)
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { isCurrentMenu } from '@/utils/menu'

defineProps({ menus: { type: Array, required: true } })

const route = useRoute()
// 펼친 묶음의 메뉴 ID. 없으면 빈 글자
const openId = ref('')
const nav = ref(null)
const close = () => (openId.value = '')
const toggle = (menuId) => (openId.value = openId.value === menuId ? '' : menuId)

// 메뉴 밖을 누르거나 다른 화면으로 가면 닫는다.
const closeOutside = (event) => {
  if (!nav.value?.contains(event.target)) close()
}
watch(() => route.path, close)
onMounted(() => document.addEventListener('pointerdown', closeOutside))
onUnmounted(() => document.removeEventListener('pointerdown', closeOutside))
</script>

<template>
  <nav ref="nav" class="nav" aria-label="주 메뉴" @keydown.esc="close">
    <div v-for="menu in menus" :key="menu.menuId" class="item">
      <router-link
        v-if="menu.menuUrl"
        :to="menu.menuUrl"
        :class="{ current: isCurrentMenu(route.path, menu) }"
      >
        {{ menu.menuNm }}
      </router-link>
      <template v-else>
        <button
          type="button"
          :class="{ current: isCurrentMenu(route.path, menu) }"
          :aria-expanded="openId === menu.menuId"
          @click="toggle(menu.menuId)"
        >
          {{ menu.menuNm }} <span aria-hidden="true">▾</span>
        </button>
        <ul v-if="openId === menu.menuId">
          <li v-for="child in menu.children" :key="child.menuId">
            <router-link
              :to="child.menuUrl"
              :class="{ current: isCurrentMenu(route.path, child) }"
              @click="close"
            >
              {{ child.menuNm }}
            </router-link>
          </li>
        </ul>
      </template>
    </div>
  </nav>
</template>

<style scoped lang="scss" src="./HeaderNav.scss"></style>
