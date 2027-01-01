// 여러 화면이 같이 쓰는 상태(Pinia). 지금은 백엔드 연결 상태 하나다.
import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getHealth } from '@/api/health'

// 전역 상태 예시: 백엔드 연결 상태. 도메인 store 는 이 폴더에 추가한다.
export const useAppStore = defineStore('app', () => {
  // backendStatus: 화면에 보이는 연결 상태 문구
  const backendStatus = ref('확인 중')

  // GET /api/health 로 연결 상태 문구를 갱신한다.
  async function checkBackend() {
    try {
      const body = await getHealth()
      const isUp = body?.status === 'UP'
      backendStatus.value = isUp ? '연결됨' : '응답 이상'
    } catch {
      backendStatus.value = '연결 안 됨'
    }
  }

  return { backendStatus, checkBackend }
})
