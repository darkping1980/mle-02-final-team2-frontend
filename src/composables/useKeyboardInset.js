// 화면 키보드가 가리는 높이(px). 아래에 고정한 도구 모음을 키보드 위로 올릴 때 쓴다.
import { onMounted, onUnmounted, ref } from 'vue'

export function useKeyboardInset() {
  const inset = ref(0)
  const viewport = window.visualViewport
  // 보이는 영역 아래에 남은 만큼이 키보드 높이다. 키보드가 없으면 0
  const update = () => {
    inset.value = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
  }
  onMounted(() => {
    viewport?.addEventListener('resize', update)
    viewport?.addEventListener('scroll', update)
  })
  onUnmounted(() => {
    viewport?.removeEventListener('resize', update)
    viewport?.removeEventListener('scroll', update)
  })
  return inset
}
