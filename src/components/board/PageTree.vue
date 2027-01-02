<script setup>
// 페이지 트리의 한 층. 하위 페이지는 자기 자신을 다시 써서 그린다.
// props: nodes(buildTree 결과), boardId
defineProps({
  nodes: { type: Array, required: true },
  boardId: { type: String, required: true },
})
</script>

<template>
  <ul class="tree">
    <li v-for="node in nodes" :key="node.boardPageId">
      <router-link :to="{ name: 'Board', params: { boardId, boardPageId: node.boardPageId } }">
        {{ node.title }}
      </router-link>
      <PageTree v-if="node.children.length" :nodes="node.children" :board-id="boardId" />
    </li>
  </ul>
</template>

<style scoped lang="scss" src="./PageTree.scss"></style>
