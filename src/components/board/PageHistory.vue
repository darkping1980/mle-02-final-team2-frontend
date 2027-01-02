<script setup>
// 버전 이력. 버전을 골라 미리 보고, 그 내용으로 편집을 시작할 수 있다.
// props: boardId, pageId, canEdit. emit: use(고른 버전). API: GET .../versions
import { onMounted } from 'vue'
import PageEditor from './PageEditor.vue'
import SkeletonLines from './SkeletonLines.vue'
import { usePageHistory } from '@/composables/usePageHistory'

const props = defineProps({
  boardId: { type: String, required: true },
  pageId: { type: String, required: true },
  canEdit: { type: Boolean, default: false },
})
defineEmits(['use'])

const { versions, selected, loading, opening, errorMessage, load, select } = usePageHistory(
  props.boardId,
  props.pageId,
)
const formatDate = (value) => new Date(value).toLocaleString('ko-KR')

onMounted(load)
</script>

<template>
  <section class="history">
    <h2>버전 이력</h2>
    <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
    <SkeletonLines v-if="loading" />
    <ol v-else>
      <li v-for="version in versions" :key="version.versionNo">
        <button
          type="button"
          class="btn"
          :class="{ 'is-busy': opening === version.versionNo }"
          :disabled="Boolean(opening)"
          @click="select(version.versionNo)"
        >
          {{ version.versionNo }}. {{ version.title }}
        </button>
        <span>{{ version.createUserNm || '회원' }} · {{ formatDate(version.createDate) }}</span>
      </li>
    </ol>
    <!-- 고른 버전의 내용 -->
    <div v-if="selected" class="preview">
      <h3>{{ selected.versionNo }}번 버전: {{ selected.title }}</h3>
      <PageEditor :key="selected.versionNo" :content="selected.contentTxt" />
      <button v-if="canEdit" type="button" class="btn" @click="$emit('use', selected)">
        이 내용으로 편집
      </button>
    </div>
  </section>
</template>

<style scoped lang="scss" src="./PageHistory.scss"></style>
