// 페이지 한 건의 읽기·편집·저장·삭제 흐름.
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { countView, createPage, deletePage, getPage, savePage } from '@/api/board'
import { sizeError } from '@/utils/pageContent'
import { EMPTY_DOC } from '@/utils/pageTree'

/** 지금 주소의 페이지와 편집 상태. reloadTree 는 트리가 달라지는 변경 뒤에 부른다. */
export function useBoardPage(reloadTree) {
  const route = useRoute()
  const router = useRouter()

  // page: 서버의 현재 내용. draft: 편집 중인 {title, contentTxt}. 편집 중이 아니면 null
  const page = ref(null)
  const draft = ref(null)
  // 편집기를 새 내용으로 다시 만들 때마다 올린다.
  const revision = ref(0)
  const dirty = ref(false)
  const busy = ref(false)
  const conflict = ref(false)
  const errorMessage = ref('')
  const boardId = computed(() => route.params.boardId || '')
  const pageId = computed(() => route.params.boardPageId || '')
  // 새로 만든 페이지는 불러온 뒤 바로 편집한다.
  let editAfterLoad = ''

  function show(next) {
    page.value = next
    draft.value = null
    dirty.value = false
    conflict.value = false
    revision.value += 1
  }

  async function load() {
    const [board, id] = [boardId.value, pageId.value]
    show(null)
    errorMessage.value = ''
    if (!board || !id) return
    try {
      const next = await getPage(board, id)
      if (id !== pageId.value) return
      show(next)
      if (editAfterLoad === id) startEdit()
      editAfterLoad = ''
      // 조회 수를 못 올려도 읽기는 계속한다.
      countView(board, id).catch(() => {})
    } catch (error) {
      errorMessage.value = error.message
    }
  }

  // from: 옛 버전을 편집 내용으로 가져올 때 그 버전. 저장은 지금 버전 번호로 한다.
  function startEdit(from) {
    const source = from ?? page.value
    draft.value = { title: source.title, contentTxt: source.contentTxt }
    dirty.value = Boolean(from)
    revision.value += 1
  }

  function change(patch) {
    draft.value = { ...draft.value, ...patch }
    dirty.value = true
  }

  // 서버 요청 하나를 실행한다. 진행 중에는 버튼을 막는다.
  async function run(task) {
    busy.value = true
    errorMessage.value = ''
    try {
      await task()
    } catch (error) {
      conflict.value = error.code === 'VERSION_CONFLICT'
      errorMessage.value = error.message
    } finally {
      busy.value = false
    }
  }

  const save = () =>
    run(async () => {
      const body = { ...draft.value, versionNo: page.value.versionNo }
      // 크기가 넘으면 보내지 않고 편집 내용을 둔 채 알린다.
      const tooLarge = sizeError(body)
      if (tooLarge) {
        errorMessage.value = tooLarge
        return
      }
      show(await savePage(boardId.value, pageId.value, body))
      await reloadTree()
    })

  // parentId 가 없으면 최상위 페이지를 만든다.
  const add = (parentId = null) =>
    run(async () => {
      const body = { parentBoardPageId: parentId, title: '제목 없음', contentTxt: EMPTY_DOC }
      const created = await createPage(boardId.value, body)
      editAfterLoad = created.boardPageId
      await reloadTree()
      router.push({
        name: 'Board',
        params: { boardId: boardId.value, boardPageId: created.boardPageId },
      })
    })

  const remove = () =>
    run(async () => {
      await deletePage(boardId.value, pageId.value, page.value.versionNo)
      dirty.value = false
      await reloadTree()
      router.push({ name: 'Board', params: { boardId: boardId.value } })
    })

  watch([boardId, pageId], load, { immediate: true })

  return {
    page,
    draft,
    revision,
    dirty,
    busy,
    conflict,
    errorMessage,
    boardId,
    pageId,
    load,
    startEdit,
    change,
    save,
    add,
    remove,
    cancel: () => show(page.value),
  }
}
