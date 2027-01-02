// 페이지를 다른 페이지 안으로 넣은 직후의 '되돌리기' 안내.
import { onUnmounted, ref } from 'vue'
import { movedInto, positionOf } from '@/utils/pageTree'

// 안내를 읽고 누를 수 있는 시간
const SHOW_MS = 6000

/**
 * pages: 평평한 목록(ref). move(pageId, 위치) → 성공 여부.
 * toast: {title, pageId, back} 또는 null. moveWithUndo 로 옮기면 안으로 들어갔을 때만 채운다.
 */
export function useMoveUndo(pages, move) {
  const toast = ref(null)
  let timer = 0

  function hide() {
    clearTimeout(timer)
    toast.value = null
  }

  async function moveWithUndo(pageId, target) {
    const back = positionOf(pages.value, pageId)
    const parent = movedInto(pages.value, pageId, target)
    hide()
    if (!(await move(pageId, target)) || !parent) return
    toast.value = { title: parent.title, pageId, back }
    timer = setTimeout(hide, SHOW_MS)
  }

  async function undo() {
    const { pageId, back } = toast.value
    hide()
    await move(pageId, back)
  }

  onUnmounted(() => clearTimeout(timer))
  return { toast, moveWithUndo, undo }
}
