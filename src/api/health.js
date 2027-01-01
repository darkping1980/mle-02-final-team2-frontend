// 백엔드 상태 확인 API.
import requestClient from '@/api/requestClient'

/** 백엔드가 살아 있으면 {status: 'UP'} */
export const getHealth = () => requestClient.get('/api/health')
