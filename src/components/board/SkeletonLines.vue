<script setup>
// 불러오는 동안 보이는 회색 뼈대. props: lines(줄 수), label(화면 낭독기에 읽어 줄 말)
defineProps({
  lines: { type: Number, default: 3 },
  label: { type: String, default: '불러오는 중' },
})
</script>

<template>
  <div class="skeleton" role="status" :aria-label="label">
    <span v-for="n in lines" :key="n"></span>
  </div>
</template>

<style scoped lang="scss" src="./SkeletonLines.scss"></style>
