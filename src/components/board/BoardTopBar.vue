<script setup>
// 좁은 화면의 게시판 맨 위 바. ☰(페이지 목록), 현재 위치, 오른쪽 버튼 자리(slot).
// props: items(crumbs 결과). emit: list
defineProps({ items: { type: Array, required: true } })
defineEmits(['list'])
</script>

<template>
  <div class="topbar">
    <button type="button" class="icon" aria-label="페이지 목록 열기" @click="$emit('list')">
      ☰
    </button>
    <p class="where">
      <template v-for="(item, index) in items" :key="index">
        <span v-if="index" class="sep" aria-hidden="true">›</span>
        <span class="crumb" :class="{ last: index === items.length - 1 }">{{ item }}</span>
      </template>
    </p>
    <div class="right"><slot /></div>
  </div>
</template>

<style scoped lang="scss" src="./BoardTopBar.scss"></style>
