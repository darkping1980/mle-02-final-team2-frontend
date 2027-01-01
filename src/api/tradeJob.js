// 질문 접수와 결과 확인 흐름. node 테스트에서 쓰도록 통신 객체를 밖에서 받는다.

// 확인 간격과 최대 대기 시간(밀리초)
const POLL_MS = 2000
const MAX_WAIT_MS = 5 * 60 * 1000
// 확인 요청이 잠깐 실패해도 작업은 계속되므로 연속으로 이만큼 실패해야 포기한다.
const MAX_POLL_ERRORS = 3
const NO_SERVER = '서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'

/** 화면에 보여 줄 오류 문구. 백엔드가 준 문구(code 가 있음)만 그대로 쓴다. */
// 요청이 실패해 화면에 알릴 때 쓴다.
export function errorText(error) {
  return error?.code ? error.message : NO_SERVER
}

/**
 * 질문을 접수하고 끝날 때까지 확인한다. 취소하면 null, 실패하면 예외를 던진다.
 *
 * @returns {Promise<{jobId: string, result: object} | null>}
 */
// 질문을 보낼 때마다 한 번 실행되고, 답이 올 때까지 2초마다 상태를 묻는다.
export async function runTradeJob(client, payload, options = {}) {
  const {
    onProgress = () => {},
    isCancelled = () => false,
    wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    now = Date.now,
  } = options

  const { jobId } = await client.post('/api/trade/jobs', payload)
  const deadline = now() + MAX_WAIT_MS
  let errors = 0

  while (now() < deadline) {
    await wait(POLL_MS)
    if (isCancelled()) return null

    let job
    try {
      job = await client.get(`/api/trade/jobs/${encodeURIComponent(jobId)}`)
      errors = 0
    } catch (error) {
      // 작업이 없거나 권한이 사라진 것은 다시 확인해도 같다.
      const retryable = !error.code || error.code.startsWith('AI_SERVER_')
      if (!retryable || ++errors >= MAX_POLL_ERRORS) throw error
      continue
    }
    if (isCancelled()) return null

    onProgress(job.progress ?? [])
    if (job.jobStatus === 'DONE') return { jobId, result: job.result }
    if (job.jobStatus === 'FAILED') {
      const message = job.failure?.message ?? '질문을 처리하지 못했습니다.'
      const code = job.failure?.code ?? 'ENGINE_ERROR'
      throw Object.assign(new Error(message), { code })
    }
  }
  throw Object.assign(new Error('답변이 너무 오래 걸립니다. 잠시 뒤 다시 질문해 주세요.'), {
    code: 'ASK_TIMEOUT',
  })
}

/** 되묻기 질문을 화면에서 쓰는 모양 { id, text, facts } 로 맞춘다. */
// 답변을 그릴 때(FollowUpQuestions) 쓴다.
export function followUps(result) {
  const questions = result?.questions ?? []
  return questions.map((question, index) => {
    // 선택지가 있으면 그 문장들, 없으면 예·아니오 문장
    const candidates = question.options
      ? question.options.map((option) => option.fact)
      : [question.yesFact, question.noFact]
    return {
      id: question.id || `q${index}`,
      text: question.text || question.question || '',
      // 빈 문장은 버린다.
      facts: candidates.filter(Boolean),
    }
  })
}
