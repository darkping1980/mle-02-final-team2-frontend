<script setup>
// 좁은 화면의 햄버거 버튼과 옆에서 나오는 메뉴. 묶음은 펼침식이고 메뉴를 누르면 닫힌다.
// props: menus(menuTree 결과), userName
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { isCurrentMenu } from '@/utils/menu'

defineProps({
  menus: { type: Array, required: true },
  userName: { type: String, default: '' },
})

const route = useRoute()
// dialog 를 쓰면 열려 있는 동안 초점이 안에 머물고 Esc 로 닫힌다.
const dialog = ref(null)
const close = () => dialog.value?.close()
// 바깥(어두운 부분)을 누르면 닫는다.
const closeOutside = (event) => {
  if (event.target === dialog.value) close()
}

watch(() => route.path, close)
// 창이 넓어지면 가로 메뉴가 보이므로 닫는다.
const wide = window.matchMedia('(min-width: 769px)')
onMounted(() => wide.addEventListener('change', close))
onUnmounted(() => wide.removeEventListener('change', close))
</script>

<template>
  <!-- 부모가 주는 class 가 붙도록 하나로 감싼다. -->
  <div>
    <button type="button" class="hamburger" aria-label="메뉴 열기" @click="dialog.showModal()">
      <span></span><span></span><span></span>
    </button>
    <dialog ref="dialog" aria-label="메뉴" @click="closeOutside">
      <div class="panel">
        <div class="head">
          <strong>{{ userName }}</strong>
          <button type="button" class="close" aria-label="메뉴 닫기" @click="close">✕</button>
        </div>
        <nav>
          <template v-for="menu in menus" :key="menu.menuId">
            <router-link
              v-if="menu.menuUrl"
              :to="menu.menuUrl"
              :class="{ current: isCurrentMenu(route.path, menu) }"
              @click="close"
            >
              {{ menu.menuNm }}
            </router-link>
            <!-- 지금 화면이 든 묶음은 펼친 채로 연다. -->
            <details v-else :open="isCurrentMenu(route.path, menu)">
              <summary>{{ menu.menuNm }}</summary>
              <router-link
                v-for="child in menu.children"
                :key="child.menuId"
                :to="child.menuUrl"
                :class="{ current: isCurrentMenu(route.path, child) }"
                @click="close"
              >
                {{ child.menuNm }}
              </router-link>
            </details>
          </template>
        </nav>
      </div>
    </dialog>
  </div>
</template>

<style scoped lang="scss" src="./HeaderDrawer.scss"></style>
