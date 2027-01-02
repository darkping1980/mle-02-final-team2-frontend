<script setup>
// 하위 페이지로 넣은 직후 아래에 잠깐 뜨는 안내. props: title(들어간 상위 페이지). emit: undo
defineProps({ title: { type: String, required: true } })
defineEmits(['undo'])
</script>

<template>
  <div class="toast" role="status">
    <span class="text">‘{{ title }}’ 안으로 옮겼어요</span>
    <button type="button" @click="$emit('undo')">되돌리기</button>
  </div>
</template>

<style scoped lang="scss" src="./MoveToast.scss"></style>
