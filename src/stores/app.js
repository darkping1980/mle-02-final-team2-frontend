import { ref } from 'vue'
import { defineStore } from 'pinia'
import requestClient from '@/composables/requestClient'

// 전역 상태 예시: 백엔드 연결 상태. 도메인 store 는 이 폴더에 추가한다.
export const useAppStore = defineStore('app', () => {
  const backendStatus = ref('확인 중')

  // GET /api/health 로 연결 상태 문구를 갱신한다.
  async function checkBackend() {
    try {
      const body = await requestClient.get('/api/health')
      backendStatus.value = body?.status === 'UP' ? '연결됨' : '응답 이상'
    } catch {
      backendStatus.value = '연결 안 됨'
    }
  }

  return { backendStatus, checkBackend }
})
