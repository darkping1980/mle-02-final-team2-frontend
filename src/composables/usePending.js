// 컴포넌트에서 쓰는 진행 중 기록. has(name) 을 읽으면 화면이 따라 바뀐다.
import { reactive } from 'vue'
import { createPending } from '@/utils/pending'

export const usePending = () => createPending(reactive(new Set()))
