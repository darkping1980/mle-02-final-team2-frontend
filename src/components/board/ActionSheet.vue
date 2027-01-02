<script setup>
// 아래에서 올라오는 작업 목록. 고르면 닫고 실행한다. 밖에서 open() 을 부른다.
// props: actions([{label, run, danger}])
import { ref } from 'vue'

defineProps({ actions: { type: Array, required: true } })

const dialog = ref(null)
const close = () => dialog.value?.close()
const closeOutside = (event) => {
  if (event.target === dialog.value) close()
}
function choose(action) {
  close()
  action.run()
}
defineExpose({ open: () => dialog.value.showModal() })
</script>

<template>
  <dialog ref="dialog" class="sheet" aria-label="페이지 작업" @click="closeOutside">
    <div class="panel">
      <button
        v-for="action in actions"
        :key="action.label"
        type="button"
        :class="{ danger: action.danger }"
        @click="choose(action)"
      >
        {{ action.label }}
      </button>
      <button type="button" class="cancel" @click="close">닫기</button>
    </div>
  </dialog>
</template>

<style scoped lang="scss" src="./ActionSheet.scss"></style>
