<script setup>
// 페이지 트리의 한 층. 하위 페이지는 자기 자신을 다시 써서 그린다.
// props: nodes(buildTree 결과), boardId, drag(usePageDrag. 옮길 수 없으면 null)
defineProps({
  nodes: { type: Array, required: true },
  boardId: { type: String, required: true },
  drag: { type: Object, default: null },
})
</script>

<template>
  <ul class="tree">
    <li v-for="node in nodes" :key="node.boardPageId">
      <router-link
        :to="{ name: 'Board', params: { boardId, boardPageId: node.boardPageId } }"
        :draggable="drag ? 'true' : undefined"
        :class="[
          drag?.overId === node.boardPageId && `drop-${drag.zone}`,
          drag?.dragId === node.boardPageId && 'dragging',
        ]"
        @dragstart="drag?.start($event, node.boardPageId)"
        @dragover="drag?.over($event, node.boardPageId)"
        @dragleave="drag?.leave(node.boardPageId)"
        @drop="drag?.drop($event, node.boardPageId)"
        @dragend="drag?.end()"
      >
        {{ node.title }}
      </router-link>
      <PageTree
        v-if="node.children.length"
        :nodes="node.children"
        :board-id="boardId"
        :drag="drag"
      />
    </li>
  </ul>
</template>

<style scoped lang="scss" src="./PageTree.scss"></style>
