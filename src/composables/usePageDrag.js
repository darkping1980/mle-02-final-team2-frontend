// 페이지 목록의 끌어서 놓기 상태. PageTree 가 쓴다.
import { reactive } from 'vue'
import { dropTarget } from '@/utils/pageTree'

// 줄의 위아래 1/4은 앞뒤(순서 바꾸기), 가운데는 안쪽(하위로 넣기)으로 본다.
const EDGE = 0.25

function zoneOf(event) {
  const box = event.currentTarget.getBoundingClientRect()
  const ratio = (event.clientY - box.top) / box.height
  if (ratio < EDGE) return 'before'
  return ratio > 1 - EDGE ? 'after' : 'inside'
}

/**
 * pages: 평평한 페이지 목록(ref). move(pageId, 위치): 놓았을 때 부른다.
 * dragId 는 끌고 있는 페이지, overId·zone 은 놓일 자리다. 놓을 수 없는 곳에서는 overId 가 null
 */
export function usePageDrag(pages, move) {
  const drag = reactive({
    dragId: null,
    overId: null,
    zone: null,

    start(event, id) {
      drag.dragId = id
      event.dataTransfer.effectAllowed = 'move'
      // Firefox 는 값을 넣어야 끌기가 시작된다.
      event.dataTransfer.setData('text/plain', id)
    },

    over(event, id) {
      if (!drag.dragId) return
      const zone = zoneOf(event)
      const allowed = dropTarget(pages.value, drag.dragId, id, zone)
      drag.overId = allowed ? id : null
      drag.zone = allowed ? zone : null
      // preventDefault 를 해야 놓을 수 있다.
      if (allowed) event.preventDefault()
    },

    leave(id) {
      if (drag.overId === id) drag.overId = null
    },

    drop(event, id) {
      event.preventDefault()
      const target = dropTarget(pages.value, drag.dragId, id, zoneOf(event))
      const dragId = drag.dragId
      drag.end()
      if (target) move(dragId, target)
    },

    // 목록 아래의 '최상위 맨 뒤' 자리에 놓았을 때
    dropToRoot(event) {
      event.preventDefault()
      const dragId = drag.dragId
      drag.end()
      if (dragId) move(dragId, { parentBoardPageId: null, beforeBoardPageId: null })
    },

    end() {
      drag.dragId = null
      drag.overId = null
      drag.zone = null
    },
  })
  return drag
}
