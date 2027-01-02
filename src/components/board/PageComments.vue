<script setup>
// 페이지 댓글. 답글은 한 단계만 단다.
// props: boardId, pageId. API: GET·POST·DELETE .../comments
import { onMounted, ref } from 'vue'
import SkeletonLines from './SkeletonLines.vue'
import { usePageComments } from '@/composables/usePageComments'

const props = defineProps({
  boardId: { type: String, required: true },
  pageId: { type: String, required: true },
})

const { thread, busy, action, loading, errorMessage, load, add, remove } = usePageComments(
  props.boardId,
  props.pageId,
)
// text: 입력 중인 댓글. replyTo: 답글을 다는 원 댓글 번호(없으면 null)
const text = ref('')
const replyTo = ref(null)
const formatDate = (value) => new Date(value).toLocaleString('ko-KR')

// 등록에 실패하면 입력한 글을 남겨 둔다.
async function submit() {
  if (!text.value.trim()) return
  if (await add(text.value, replyTo.value)) {
    text.value = ''
    replyTo.value = null
  }
}

function confirmRemove(commentNo) {
  if (window.confirm('댓글을 삭제할까요?')) remove(commentNo)
}

onMounted(load)
</script>

<template>
  <section class="comments">
    <h2>댓글</h2>
    <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
    <SkeletonLines v-if="loading" :lines="2" />
    <ul v-else>
      <li v-for="item in thread" :key="item.commentNo" :class="{ reply: item.parentCommentNo }">
        <p v-if="item.deleted" class="meta">삭제한 댓글입니다.</p>
        <template v-else>
          <p class="meta">{{ item.createUserNm || '회원' }} · {{ formatDate(item.createDate) }}</p>
          <p class="body">{{ item.contentTxt }}</p>
          <button v-if="!item.parentCommentNo" type="button" @click="replyTo = item.commentNo">
            답글
          </button>
          <button
            v-if="item.canDelete"
            type="button"
            :class="{ 'is-busy': action === item.commentNo }"
            :disabled="busy"
            @click="confirmRemove(item.commentNo)"
          >
            삭제
          </button>
        </template>
      </li>
    </ul>

    <form @submit.prevent="submit">
      <p v-if="replyTo" class="meta">
        답글 작성 중
        <button type="button" @click="replyTo = null">취소</button>
      </p>
      <label class="sr-only" for="comment-input">댓글 내용</label>
      <textarea id="comment-input" v-model="text" rows="3" maxlength="2000"></textarea>
      <button
        type="submit"
        class="btn"
        :class="{ 'is-busy': action === 'add' }"
        :disabled="busy || !text.trim()"
      >
        등록
      </button>
    </form>
  </section>
</template>

<style scoped lang="scss" src="./PageComments.scss"></style>
