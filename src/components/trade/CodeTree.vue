<script setup>
// 물품별 번호 고르기 트리(류 → 호 → 소호 → 10자리). 펼치기·검색은 화면에서만 처리하고 서버를 부르지 않는다.
// props: tree(API 의 result.tree), disabled. 이벤트: submit({물품 id: 고른 번호})
import { computed, reactive, ref, useId } from 'vue'
import CodeTreeNode from '@/components/trade/CodeTreeNode.vue'
import { findPath, initialOpen, isSelectionComplete, searchTree } from '@/utils/codeTree'

const props = defineProps({
  tree: { type: Object, required: true },
  disabled: { type: Boolean, default: false },
})
const emit = defineEmits(['submit'])

const uid = useId()
const query = ref('')
// 다시 고를 때는 앞에서 고른 번호가 체크된 채로 연다.
const selected = reactive(
  Object.fromEntries(
    props.tree.items.filter((item) => item.selected).map((item) => [item.id, item.selected]),
  ),
)
const opened = reactive(
  Object.fromEntries(
    props.tree.items.map((item) => [item.id, initialOpen(item.nodes, item.selected)]),
  ),
)

// 검색 중에는 찾은 가지를 펼쳐 보이고, 지우면 사용자가 펼쳐 둔 상태로 돌아간다.
const views = computed(() =>
  props.tree.items.map((item) => {
    const found = searchTree(item.nodes, query.value)
    return {
      ...item,
      visible: found?.visible ?? null,
      openKeys: found ? new Set([...found.open, ...opened[item.id]]) : opened[item.id],
      roots: found ? item.nodes.filter((node) => found.visible.has(node.key)) : item.nodes,
      path: findPath(item.nodes, selected[item.id]),
    }
  }),
)
const isReady = computed(() => isSelectionComplete(props.tree.items, selected))

function toggle(itemId, key) {
  const keys = opened[itemId]
  if (keys.has(key)) keys.delete(key)
  else keys.add(key)
}

function select(itemId, pick) {
  selected[itemId] = pick
}
</script>

<template>
  <div class="code-tree">
    <p class="guide">+ 로 펼쳐 비교하고, 물품마다 맞는 번호 하나를 골라 주세요.</p>
    <label class="search">
      <span>트리에서 찾기</span>
      <input v-model="query" type="search" placeholder="품명이나 번호 (예: 이어폰, 8518)" />
    </label>

    <section v-for="item in views" :key="item.id" class="item">
      <h3>{{ item.name }}</h3>
      <p class="path" aria-live="polite">
        <template v-if="item.path.length">
          고른 번호:
          <strong>{{ item.path.at(-1).code }} {{ item.path.at(-1).label }}</strong>
        </template>
        <template v-else>아직 고른 번호가 없습니다.</template>
      </p>
      <p v-for="hint in item.hints" :key="hint" class="hint">확인할 점: {{ hint }}</p>
      <p v-if="!item.roots.length" class="empty">찾는 번호가 없습니다.</p>
      <ul>
        <CodeTreeNode
          v-for="node in item.roots"
          :key="node.key"
          :node="node"
          :group="`${uid}-${item.id}`"
          :selected="selected[item.id]"
          :open-keys="item.openKeys"
          :visible="item.visible"
          :disabled="disabled"
          @toggle="toggle(item.id, $event)"
          @select="select(item.id, $event)"
        />
      </ul>
    </section>

    <button
      type="button"
      class="submit"
      :disabled="disabled || !isReady"
      @click="emit('submit', { ...selected })"
    >
      이 번호로 정리하기
    </button>
  </div>
</template>

<style scoped lang="scss" src="./CodeTree.scss"></style>
