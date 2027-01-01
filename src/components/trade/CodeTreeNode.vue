<script setup>
// 트리의 노드 하나와 그 아래(자기 자신을 다시 쓴다).
// props: node, group(라디오 묶음 이름), selected(고른 번호), openKeys, visible(검색 중 보일 노드), disabled
// 이벤트: toggle(노드 key), select(번호)
import { computed } from 'vue'
import { countPicks } from '@/utils/codeTree'

const props = defineProps({
  node: { type: Object, required: true },
  group: { type: String, required: true },
  selected: { type: String, default: '' },
  openKeys: { type: Set, required: true },
  visible: { type: Set, default: null },
  disabled: { type: Boolean, default: false },
})
const emit = defineEmits(['toggle', 'select'])

const isFoldable = computed(() => props.node.children.length > 0 || props.node.hints.length > 0)
const isOpen = computed(() => props.openKeys.has(props.node.key))
const below = computed(() => countPicks(props.node))
const children = computed(() =>
  props.visible
    ? props.node.children.filter((child) => props.visible.has(child.key))
    : props.node.children,
)

// 류 줄은 '제85류'를 이름 앞에 둔다.
const isChapter = computed(() => props.node.key.startsWith('chapter:'))

// 고를 수 있는 줄을 누르면 고르고, 아니면 펼치고 접는다.
function press() {
  if (!props.node.pick) {
    if (isFoldable.value) emit('toggle', props.node.key)
  } else if (!props.disabled) {
    emit('select', props.node.pick)
  }
}
</script>

<template>
  <li>
    <div class="row" :class="{ picked: node.pick && node.pick === selected }">
      <button
        v-if="isFoldable"
        type="button"
        class="fold"
        :aria-expanded="isOpen"
        :aria-label="`${node.label} 펼치기`"
        @click="emit('toggle', node.key)"
      >
        {{ isOpen ? '−' : '+' }}
      </button>
      <span v-else class="fold-gap"></span>
      <input
        v-if="node.pick"
        type="radio"
        :name="group"
        :checked="node.pick === selected"
        :disabled="disabled"
        :aria-label="`${node.code} ${node.label}`"
        @change="emit('select', node.pick)"
      />
      <span class="name" :class="{ heading: !node.code, chapter: isChapter }" @click="press">
        <span class="label">{{ node.label }}</span>
        <span v-if="node.code" class="code">{{ node.code }}</span>
        <button
          v-if="below && !isOpen"
          type="button"
          class="more"
          @click.stop="emit('toggle', node.key)"
        >
          하위 {{ below }}개 보기
        </button>
      </span>
    </div>

    <template v-if="isOpen">
      <p v-for="hint in node.hints" :key="hint" class="hint">확인할 점: {{ hint }}</p>
      <ul v-if="children.length">
        <CodeTreeNode
          v-for="child in children"
          :key="child.key"
          :node="child"
          :group="group"
          :selected="selected"
          :open-keys="openKeys"
          :visible="visible"
          :disabled="disabled"
          @toggle="emit('toggle', $event)"
          @select="emit('select', $event)"
        />
      </ul>
    </template>
  </li>
</template>

<style scoped lang="scss" src="./CodeTreeNode.scss"></style>
