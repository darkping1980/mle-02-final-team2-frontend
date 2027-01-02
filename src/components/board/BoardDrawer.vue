<script setup>
// 좁은 화면에서 왼쪽에서 밀어 나오는 창. 내용은 slot 으로 받는다. 밖에서 open(), close() 를 부른다.
import { ref } from 'vue'

// dialog 를 쓰면 열려 있는 동안 초점이 안에 머물고 Esc 로 닫힌다.
const dialog = ref(null)
const close = () => dialog.value?.close()
// 바깥(어두운 부분)을 누르면 닫는다.
const closeOutside = (event) => {
  if (event.target === dialog.value) close()
}
defineExpose({ open: () => dialog.value.showModal(), close })
</script>

<template>
  <dialog ref="dialog" class="drawer" aria-label="페이지 목록" @click="closeOutside">
    <div class="panel">
      <button type="button" class="close" aria-label="페이지 목록 닫기" @click="close">✕</button>
      <slot />
    </div>
  </dialog>
</template>

<style scoped lang="scss" src="./BoardDrawer.scss"></style>
