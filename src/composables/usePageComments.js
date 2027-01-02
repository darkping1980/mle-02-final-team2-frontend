// 페이지 댓글의 상태.
import { computed, ref } from 'vue'
import { createComment, deleteComment, getComments } from '@/api/board'
import { threadComments } from '@/utils/pageTree'

/** 댓글 목록과 등록·삭제. boardId, pageId 는 컴포넌트가 살아 있는 동안 바뀌지 않는다. */
export function usePageComments(boardId, pageId) {
  const comments = ref([])
  const busy = ref(false)
  const errorMessage = ref('')
  // 원 댓글 뒤에 답글이 오는 순서. comments 가 바뀌면 다시 계산한다.
  const thread = computed(() => threadComments(comments.value))

  async function load() {
    try {
      comments.value = (await getComments(boardId, pageId)) ?? []
    } catch (error) {
      errorMessage.value = error.message
    }
  }

  // 보내고 목록을 다시 받는다. 성공하면 true
  async function send(task) {
    busy.value = true
    errorMessage.value = ''
    try {
      await task()
      await load()
      return true
    } catch (error) {
      errorMessage.value = error.message
      return false
    } finally {
      busy.value = false
    }
  }

  const add = (contentTxt, parentCommentNo = null) =>
    send(() => createComment(boardId, pageId, { contentTxt, parentCommentNo }))
  const remove = (commentNo) => send(() => deleteComment(boardId, pageId, commentNo))

  return { thread, busy, errorMessage, load, add, remove }
}
