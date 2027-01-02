<script setup>
// 페이지 트리의 한 층. 하위 페이지는 자기 자신을 다시 써서 그린다.
// props: nodes(buildTree 결과), boardId, drag(usePageDrag. 옮길 수 없으면 null),
//        collapsed(접은 페이지 ID 의 Set), movingId(옮기는 중인 페이지). emit: toggle(페이지 ID)
defineProps({
  nodes: { type: Array, required: true },
  boardId: { type: String, required: true },
  drag: { type: Object, default: null },
  collapsed: { type: Set, required: true },
  movingId: { type: String, default: '' },
})
defineEmits(['toggle'])
</script>

<template>
  <ul class="tree">
    <li v-for="node in nodes" :key="node.boardPageId">
      <div class="row">
        <!-- 하위가 있으면 접기/펼치기 화살표, 없으면 같은 폭의 빈 자리 -->
        <button
          v-if="node.children.length"
          type="button"
          class="toggle"
          :aria-expanded="!collapsed.has(node.boardPageId)"
          :aria-label="`${node.title} 하위 페이지 접기/펼치기`"
          @click="$emit('toggle', node.boardPageId)"
        >
          {{ collapsed.has(node.boardPageId) ? '▸' : '▾' }}
        </button>
        <span v-else class="toggle"></span>
        <router-link
          :to="{ name: 'Board', params: { boardId, boardPageId: node.boardPageId } }"
          :draggable="drag ? 'true' : undefined"
          :class="[
            drag?.overId === node.boardPageId && `drop-${drag.zone}`,
            drag?.dragId === node.boardPageId && 'dragging',
            movingId === node.boardPageId && 'is-busy',
          ]"
          @dragstart="drag?.start($event, node.boardPageId)"
          @dragover="drag?.over($event, node.boardPageId)"
          @dragleave="drag?.leave(node.boardPageId)"
          @drop="drag?.drop($event, node.boardPageId)"
          @dragend="drag?.end()"
        >
          {{ node.title }}
          <span v-if="drag?.overId === node.boardPageId && drag.zone === 'inside'" class="hint"
            >하위로 넣기</span
          >
        </router-link>
      </div>
      <PageTree
        v-if="node.children.length && !collapsed.has(node.boardPageId)"
        :nodes="node.children"
        :board-id="boardId"
        :drag="drag"
        :collapsed="collapsed"
        :moving-id="movingId"
        @toggle="$emit('toggle', $event)"
      />
    </li>
  </ul>
</template>

<style scoped lang="scss" src="./PageTree.scss"></style>
