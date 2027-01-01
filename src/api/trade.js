// 품목분류 화면이 부르는 API.
import requestClient from '@/api/requestClient'
import { runTradeJob } from '@/api/tradeJob'

/** 근거 자료의 출처 목록 */
export const getSources = () => requestClient.get('/api/trade/sources')

/** JPEG 한 장에서 품명·재질·용도 등을 읽는다. */
export const readPhoto = (blob) => requestClient.post('/api/trade/photos', blob)

/** 질문을 접수하고 끝날 때까지 확인한다. 결과와 옵션은 runTradeJob 과 같다. */
export const runJob = (payload, options) => runTradeJob(requestClient, payload, options)
