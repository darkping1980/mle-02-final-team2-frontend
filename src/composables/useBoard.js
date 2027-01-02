// 게시판과 페이지 트리의 상태. 주소의 boardId 가 바뀌면 다시 받는다.
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getBoards, getDeletedPages, getPages, restorePage } from '@/api/board'
import { buildTree } from '@/utils/pageTree'

/** 게시판 목록, 지금 게시판의 트리, 삭제한 페이지를 돌려준다. */
export function useBoard() {
  const route = useRoute()
  const router = useRouter()

  const boards = ref([])
  // pages: 서버가 준 평평한 목록. tree: pages 가 바뀌면 다시 계산한다.
  const pages = ref([])
  const deletedPages = ref([])
  const treeError = ref('')
  // 휴지통 안에 보여 줄 복구 실패 안내
  const trashError = ref('')
  const boardId = computed(() => route.params.boardId || '')
  const tree = computed(() => buildTree(pages.value))

  // 트리와 삭제한 목록을 다시 받는다. 페이지를 만들거나 지운 뒤에도 부른다.
  async function loadPages() {
    const id = boardId.value
    if (!id) return
    treeError.value = ''
    try {
      const [live, deleted] = await Promise.all([getPages(id), getDeletedPages(id)])
      if (id !== boardId.value) return
      pages.value = live ?? []
      deletedPages.value = deleted ?? []
    } catch (error) {
      pages.value = []
      deletedPages.value = []
      treeError.value = error.message
    }
  }

  // 게시판 없이 /board 로 들어오면 첫 게시판으로 옮긴다.
  function openFirstBoard() {
    if (route.name !== 'Board' || boardId.value || !boards.value.length) return
    router.replace({ name: 'Board', params: { boardId: boards.value[0].boardId } })
  }

  async function loadBoards() {
    try {
      boards.value = (await getBoards()) ?? []
      if (!boards.value.length) treeError.value = '볼 수 있는 게시판이 없습니다.'
      openFirstBoard()
    } catch (error) {
      treeError.value = error.message
    }
  }

  // 복구하면 그 페이지로 옮겨 가고 true. 실패하면 안내를 남기고 false
  async function restore(pageId) {
    trashError.value = ''
    try {
      await restorePage(boardId.value, pageId)
      await loadPages()
      router.push({ name: 'Board', params: { boardId: boardId.value, boardPageId: pageId } })
      return true
    } catch (error) {
      trashError.value = error.message
      return false
    }
  }

  // 처음 한 번, 그리고 boardId 가 바뀔 때 실행된다. 머리글의 '게시판'을 다시 누르면 boardId 가 빈다.
  watch(
    boardId,
    () => {
      openFirstBoard()
      loadPages()
    },
    { immediate: true },
  )
  loadBoards()

  return { boards, boardId, pages, tree, deletedPages, treeError, trashError, loadPages, restore }
}
