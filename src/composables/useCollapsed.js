// 페이지 트리에서 접은 가지. 지금 보는 페이지의 상위는 자동으로 편다.
import { reactive, watch } from 'vue'
import { ancestorsOf } from '@/utils/pageTree'

/** pages, pageId 는 ref. collapsed: 접은 페이지 ID 의 Set. toggle(id) */
export function useCollapsed(pages, pageId) {
  const collapsed = reactive(new Set())
  const toggle = (id) => (collapsed.has(id) ? collapsed.delete(id) : collapsed.add(id))

  // 상위 경로가 달라질 때만 편다. 목록을 다시 받아도 직접 접은 것은 그대로다.
  watch(
    () =>
      ancestorsOf(pages.value, pageId.value)
        .map((page) => page.boardPageId)
        .join(),
    (ids) => ids.split(',').forEach((id) => collapsed.delete(id)),
  )
  return { collapsed, toggle }
}
