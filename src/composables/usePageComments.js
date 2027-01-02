// 페이지 댓글의 상태.
import { computed, ref } from 'vue'
import { createComment, deleteComment, getComments } from '@/api/board'
import { threadComments } from '@/utils/pageTree'

/** 댓글 목록과 등록·삭제. boardId, pageId 는 컴포넌트가 살아 있는 동안 바뀌지 않는다. */
export function usePageComments(boardId, pageId) {
  const comments = ref([])
  // 진행 중인 작업('add' 또는 지우는 댓글 번호). 없으면 빈 글자
  const action = ref('')
  const busy = computed(() => action.value !== '')
  const loading = ref(true)
  const errorMessage = ref('')
  // 원 댓글 뒤에 답글이 오는 순서. comments 가 바뀌면 다시 계산한다.
  const thread = computed(() => threadComments(comments.value))

  async function load() {
    try {
      comments.value = (await getComments(boardId, pageId)) ?? []
    } catch (error) {
      errorMessage.value = error.message
    } finally {
      loading.value = false
    }
  }

  // 보내고 목록을 다시 받는다. 성공하면 true. 보내는 중에 다시 부르면 아무 것도 하지 않는다.
  async function send(name, task) {
    if (busy.value) return false
    action.value = name
    errorMessage.value = ''
    try {
      await task()
      await load()
      return true
    } catch (error) {
      errorMessage.value = error.message
      return false
    } finally {
      action.value = ''
    }
  }

  const add = (contentTxt, parentCommentNo = null) =>
    send('add', () => createComment(boardId, pageId, { contentTxt, parentCommentNo }))
  const remove = (commentNo) => send(commentNo, () => deleteComment(boardId, pageId, commentNo))

  return { thread, busy, action, loading, errorMessage, load, add, remove }
}
