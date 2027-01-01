// 질문 접수·확인 흐름(tradeJob) 테스트
import assert from 'node:assert/strict'
import test from 'node:test'

import { errorText, followUps, runTradeJob } from '../src/composables/tradeJob.js'

const noWait = { wait: async () => {} }

function client(replies) {
  return {
    post: async () => ({ jobId: 'j1' }),
    get: async () => {
      const next = replies.shift()
      if (next instanceof Error) throw next
      return next
    },
  }
}

const apiError = (code) => Object.assign(new Error(code), { code })

test('끝날 때까지 확인하고 결과를 돌려준다', async () => {
  const seen = []
  const done = await runTradeJob(
    client([
      { jobStatus: 'RUNNING', progress: ['검색'] },
      apiError('AI_SERVER_TIMEOUT'),
      { jobStatus: 'DONE', result: { answer: '답' } },
    ]),
    { question: 'q' },
    { ...noWait, onProgress: (progress) => seen.push(progress) },
  )

  assert.deepEqual(done, { jobId: 'j1', result: { answer: '답' } })
  assert.deepEqual(seen[0], ['검색'])
})

test('작업 실패와 연속 오류는 예외가 된다', async () => {
  const failed = { jobStatus: 'FAILED', failure: { code: 'LLM_TIMEOUT', message: '늦음' } }
  await assert.rejects(runTradeJob(client([failed]), {}, noWait), { code: 'LLM_TIMEOUT' })

  const offline = [1, 2, 3].map(() => apiError('AI_SERVER_OFFLINE'))
  await assert.rejects(runTradeJob(client(offline), {}, noWait), { code: 'AI_SERVER_OFFLINE' })
  await assert.rejects(runTradeJob(client([apiError('JOB_NOT_FOUND')]), {}, noWait), {
    code: 'JOB_NOT_FOUND',
  })
})

test('취소하면 더 확인하지 않는다', async () => {
  assert.equal(await runTradeJob(client([]), {}, { ...noWait, isCancelled: () => true }), null)
})

test('되묻기 두 가지 모양을 같은 모양으로 바꾼다', () => {
  const result = {
    questions: [
      { id: 'Q1', text: '재질은?', options: [{ fact: '면' }, { fact: '합성섬유' }] },
      { id: 'a1', question: '자수가 있나요?', yesFact: '자수 있음', noFact: '자수 없음' },
    ],
  }

  assert.deepEqual(followUps(result), [
    { id: 'Q1', text: '재질은?', facts: ['면', '합성섬유'] },
    { id: 'a1', text: '자수가 있나요?', facts: ['자수 있음', '자수 없음'] },
  ])
})

test('백엔드 문구가 아닌 오류는 안내 문구로 바꾼다', () => {
  assert.equal(errorText(apiError('X')), 'X')
  assert.match(errorText(new TypeError('Failed to fetch')), /연결하지 못했습니다/)
})
