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

<style scoped>
/* 가지 선: 왼쪽 세로줄과 노드로 가는 가로줄 */
li {
  position: relative;
  padding-left: 18px;
}

li::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 4px;
  border-left: 1px solid var(--color-border);
}

li::after {
  content: '';
  position: absolute;
  top: 15px;
  left: 4px;
  width: 10px;
  border-top: 1px solid var(--color-border);
}

li:last-child::before {
  bottom: auto;
  height: 15px;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

/* 이름이 여러 줄이어도 버튼은 첫 줄에 둔다 (가지 선과 높이를 맞춤) */
.row {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 3px 6px;
  border-radius: 6px;
}

.row:hover {
  background: #f1f5f9;
}

.row.picked {
  background: var(--color-primary-soft);
}

.row.picked .label,
.heading .label {
  font-weight: 700;
}

.fold,
.fold-gap {
  flex: none;
  width: 22px;
  height: 22px;
}

.fold {
  padding: 0;
  border: 1px solid var(--color-primary);
  border-radius: 5px;
  background: #fff;
  color: var(--color-primary);
  font: inherit;
  line-height: 1;
  cursor: pointer;
}

input {
  flex: none;
  margin: 5px 0 0;
  accent-color: var(--color-primary);
}

.name {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: var(--space-3);
  min-width: 0;
  line-height: 1.5;
  cursor: pointer;
}

.code {
  color: var(--color-text-muted);
  font-size: 0.85rem;
  font-variant-numeric: tabular-nums;
}

/* 류 줄: 번호를 이름 앞에 */
.chapter .code {
  order: -1;
  font-weight: 700;
}

.more {
  padding: 0 10px;
  border: 1px solid #c7d2fe;
  border-radius: 999px;
  background: #fff;
  color: var(--color-primary-dark);
  font: inherit;
  font-size: 0.8rem;
  cursor: pointer;
}

.hint {
  margin: 0;
  padding: 1px 0 1px 34px;
  color: var(--color-warning);
  font-size: 0.8rem;
  line-height: 1.5;
}

button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
</style>
