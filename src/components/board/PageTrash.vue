<script setup>
// 휴지통. 버튼을 누르면 작은 창에서 삭제한 페이지를 보고 복구한다.
// props: pages(서버가 준, 내가 복구할 수 있는 삭제한 페이지), error, restore(pageId → 성공 여부)
// emit: open(창을 열 때)
import { ref } from 'vue'

const props = defineProps({
  pages: { type: Array, required: true },
  error: { type: String, default: '' },
  restore: { type: Function, required: true },
})
const emit = defineEmits(['open'])

const dialog = ref(null)
// 복구 요청 중에는 버튼을 막는다.
const busy = ref(false)

function open() {
  emit('open')
  dialog.value.showModal()
}

// 성공하면 복구한 페이지가 보이게 창을 닫는다.
async function restorePage(pageId) {
  busy.value = true
  const restored = await props.restore(pageId)
  busy.value = false
  if (restored) dialog.value.close()
}
</script>

<template>
  <button type="button" class="trash-button" @click="open">휴지통</button>
  <dialog ref="dialog" aria-labelledby="trash-title">
    <h3 id="trash-title">휴지통</h3>
    <p v-if="error" role="alert" class="error">{{ error }}</p>
    <p v-if="!pages.length" class="empty">비어 있어요</p>
    <ul v-else>
      <li v-for="item in pages" :key="item.boardPageId">
        <span>{{ item.title }}</span>
        <button type="button" class="btn" :disabled="busy" @click="restorePage(item.boardPageId)">
          복구
        </button>
      </li>
    </ul>
    <button type="button" class="btn" @click="dialog.close()">닫기</button>
  </dialog>
</template>

<style scoped lang="scss" src="./PageTrash.scss"></style>
