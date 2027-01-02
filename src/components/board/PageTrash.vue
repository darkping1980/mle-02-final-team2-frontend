<script setup>
// 휴지통. 버튼을 누르면 작은 창에서 삭제한 페이지를 보고 복구한다. 관리자는 영구 삭제도 한다.
// props: pages(서버가 준, 내가 복구할 수 있는 삭제한 페이지), error, restore(pageId → 성공 여부),
//        canPurge(관리자인지), purge(pageId → {pageCount, attachCount} 또는 null), loading(목록을 받는 중)
// emit: open(창을 열 때)
import { ref } from 'vue'
import SkeletonLines from './SkeletonLines.vue'
import { descendantIds } from '@/utils/pageTree'

const props = defineProps({
  pages: { type: Array, required: true },
  error: { type: String, default: '' },
  restore: { type: Function, required: true },
  canPurge: { type: Boolean, default: false },
  purge: { type: Function, required: true },
  loading: { type: Boolean, default: false },
})
const emit = defineEmits(['open'])

const dialog = ref(null)
// 진행 중인 요청 '종류:페이지ID'. 그동안 버튼을 막고 누른 버튼에 빙글이를 보인다.
const busy = ref('')
// 영구 삭제한 뒤의 안내
const notice = ref('')

function open() {
  notice.value = ''
  emit('open')
  dialog.value.showModal()
}

// 성공하면 복구한 페이지가 보이게 창을 닫는다.
async function restorePage(pageId) {
  if (busy.value) return
  busy.value = `restore:${pageId}`
  const restored = await props.restore(pageId)
  busy.value = ''
  if (restored) dialog.value.close()
}

// 되돌릴 수 없어 한 번 더 묻는다. 휴지통에 있는 하위 페이지도 함께 지워진다.
async function purgePage(item) {
  if (busy.value) return
  const children = descendantIds(props.pages, item.boardPageId).size
  const withChildren = children ? ` 휴지통의 하위 페이지 ${children}개도 함께 지워집니다.` : ''
  const message = `'${item.title}' 페이지를 영구 삭제할까요?\n\n이력·댓글·첨부까지 지워지고 되돌릴 수 없습니다.${withChildren}`
  if (!window.confirm(message)) return

  notice.value = ''
  busy.value = `purge:${item.boardPageId}`
  const result = await props.purge(item.boardPageId)
  busy.value = ''
  if (!result) return
  const files = result.attachCount
    ? ` 저장소의 첨부 파일 ${result.attachCount}개는 따로 정리해야 합니다.`
    : ''
  notice.value = `${result.pageCount}개 페이지를 영구 삭제했어요.${files}`
}
</script>

<template>
  <button type="button" class="trash-button" @click="open">휴지통</button>
  <dialog ref="dialog" aria-labelledby="trash-title">
    <h3 id="trash-title">휴지통</h3>
    <p v-if="error" role="alert" class="error">{{ error }}</p>
    <p v-if="notice" role="status" class="notice">{{ notice }}</p>
    <SkeletonLines v-if="loading" />
    <p v-else-if="!pages.length" class="empty">비어 있어요</p>
    <ul v-else>
      <li v-for="item in pages" :key="item.boardPageId">
        <span>{{ item.title }}</span>
        <span class="buttons">
          <button
            type="button"
            class="btn"
            :class="{ 'is-busy': busy === `restore:${item.boardPageId}` }"
            :disabled="Boolean(busy)"
            @click="restorePage(item.boardPageId)"
          >
            복구
          </button>
          <button
            v-if="canPurge"
            type="button"
            class="btn btn-danger"
            :class="{ 'is-busy': busy === `purge:${item.boardPageId}` }"
            :disabled="Boolean(busy)"
            @click="purgePage(item)"
          >
            영구 삭제
          </button>
        </span>
      </li>
    </ul>
    <button type="button" class="btn" @click="dialog.close()">닫기</button>
  </dialog>
</template>

<style scoped lang="scss" src="./PageTrash.scss"></style>
