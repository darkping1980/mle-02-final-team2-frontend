<script setup>
// 끌기가 어려운 화면에서도 페이지를 옮기는 메뉴. 위로·아래로, 상위 페이지 고르기.
// props: pages(평평한 목록), pageId, busy
// emit: move(위치 {parentBoardPageId, beforeBoardPageId})
import { computed, ref, watch } from 'vue'
import { parentOptions, stepTarget } from '@/utils/pageTree'

const props = defineProps({
  pages: { type: Array, required: true },
  pageId: { type: String, required: true },
  busy: { type: Boolean, default: false },
})
const emit = defineEmits(['move'])

// 마지막에 누른 버튼. 옮기는 동안 그 버튼에 빙글이를 보인다.
const pressed = ref('')
function press(name, target) {
  pressed.value = name
  emit('move', target)
}
const spinning = (name) => props.busy && pressed.value === name

// 지금 상위 페이지. 최상위면 ''
const currentParent = computed(
  () => props.pages.find((page) => page.boardPageId === props.pageId)?.parentBoardPageId || '',
)
// 고른 상위 페이지. 옮겨졌거나 다른 페이지를 열면 지금 상위로 맞춘다.
const parentId = ref('')
watch([() => props.pageId, currentParent], () => (parentId.value = currentParent.value), {
  immediate: true,
})

const options = computed(() => parentOptions(props.pages, props.pageId))
const up = computed(() => stepTarget(props.pages, props.pageId, -1))
const down = computed(() => stepTarget(props.pages, props.pageId, 1))

// 고른 상위 페이지의 맨 뒤로 옮긴다.
function moveUnder() {
  press('under', { parentBoardPageId: parentId.value || null, beforeBoardPageId: null })
}
</script>

<template>
  <div class="move">
    <button
      type="button"
      class="btn"
      :class="{ 'is-busy': spinning('up') }"
      :disabled="busy || !up"
      @click="press('up', up)"
    >
      위로
    </button>
    <button
      type="button"
      class="btn"
      :class="{ 'is-busy': spinning('down') }"
      :disabled="busy || !down"
      @click="press('down', down)"
    >
      아래로
    </button>
    <label>
      상위 페이지
      <select v-model="parentId">
        <option value="">(최상위)</option>
        <option v-for="item in options" :key="item.boardPageId" :value="item.boardPageId">
          {{ '\u3000'.repeat(item.depth) }}{{ item.title }}
        </option>
      </select>
    </label>
    <button
      type="button"
      class="btn"
      :class="{ 'is-busy': spinning('under') }"
      :disabled="busy || parentId === currentParent"
      @click="moveUnder"
    >
      옮기기
    </button>
  </div>
</template>

<style scoped lang="scss" src="./PageMove.scss"></style>
