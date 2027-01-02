// 좁은 화면(휴대전화)인지. CSS 의 반응형 구간과 같은 값을 쓴다.
import { onMounted, onUnmounted, ref } from 'vue'

const QUERY = '(max-width: 768px)'

/** narrow: 창이 좁으면 true. 창 크기가 바뀌면 따라 바뀐다. */
export function useNarrow() {
  const media = window.matchMedia(QUERY)
  const narrow = ref(media.matches)
  const update = (event) => (narrow.value = event.matches)
  onMounted(() => media.addEventListener('change', update))
  onUnmounted(() => media.removeEventListener('change', update))
  return narrow
}
