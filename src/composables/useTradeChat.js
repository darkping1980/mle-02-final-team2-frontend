// 품목분류 대화의 상태와 전송 흐름. 답변은 작업을 접수한 뒤 끝날 때까지 확인한다.
import { onUnmounted, ref } from 'vue'
import { getSources, runJob } from '@/api/trade'
import { findPath } from '@/utils/codeTree'
import { errorText } from '@/api/tradeJob'

/**
 * 대화 목록, 자료 출처, 전송 함수를 돌려준다.
 * 부르는 API: POST·GET /api/trade/jobs, GET /api/trade/sources
 */
export function useTradeChat() {
  // messages: 대화 목록. 보낼 때 하나 늘고, 답이 오면 그 항목이 채워진다.
  // sources: 자료 출처. busy: 답을 기다리는 중. nextId: 대화 번호
  const messages = ref([])
  const sources = ref([])
  const busy = ref(false)
  let nextId = 0
  // 대화를 지우거나 화면을 벗어나면 번호를 올려, 진행 중인 확인을 버린다.
  let generation = 0
  // 되묻는 중이면 다음 입력은 앞 작업에 대한 답이다.
  let previousJobId = null

  onUnmounted(() => generation++)

  // label 을 내 말풍선으로 보이고 payload 로 작업을 접수해 끝날 때까지 확인한다. 실패하면 말풍선에 오류를 적는다.
  async function send(label, payload) {
    if (busy.value) return
    busy.value = true
    const mine = generation
    messages.value.push({
      id: nextId++,
      question: label,
      progress: [],
      startedAt: Date.now(),
      // 번호를 골라 만든 답이면 트리를 보여 준 앞 작업. 다시 고를 때 이 작업에 이어 붙인다.
      sourceJobId: payload.selectedCodes ? payload.previousJobId : null,
      result: null,
      error: '',
    })
    const message = messages.value.at(-1)

    try {
      const done = await runJob(payload, {
        onProgress: (progress) => (message.progress = progress),
        isCancelled: () => mine !== generation,
      })
      if (!done) return
      message.result = done.result
      message.jobId = done.jobId
      const needsMoreFacts = done.result?.needsMoreFacts
      previousJobId = needsMoreFacts ? done.jobId : null
    } catch (error) {
      if (mine !== generation) return
      message.error = errorText(error)
    }
    busy.value = false
  }

  // 입력 칸의 글을 보낸다. 되묻는 중이면 앞 작업의 답으로 보낸다.
  function ask(question) {
    send(question, previousJobId ? { question, previousJobId } : { question })
  }

  // 되묻는 중이어도 앞 작업에 붙이지 않고 새 질문으로 보낸다 (사진에서 만든 질문).
  function askNew(question) {
    send(question, { question })
  }

  // 되묻기에서 고른 사실 문장을 답으로 보낸다.
  function chooseFact(message, fact) {
    send(fact, { question: fact, facts: [fact], previousJobId: message.jobId })
  }

  // 되묻기에서 고른 번호를 물품별 선택으로 보낸다.
  function chooseCode(message, item, option) {
    send(`${item.name}: ${option.code} ${option.name}`, {
      previousJobId: message.jobId,
      selectedCodes: { [item.itemId]: option.code },
    })
  }

  // 트리에서 고른 번호들을 보낸다. 이미 검토한 답에서 다시 고르면 처음 트리를 만든 작업에 이어 붙인다.
  function chooseCodes(message, selectedCodes) {
    const pickedItems = message.result.tree.items.filter((item) => selectedCodes[item.id])
    const lines = pickedItems.map((item) => {
      const path = findPath(item.nodes, selectedCodes[item.id])
      const picked = path.at(-1)
      return `${item.name}: ${picked?.code}`
    })
    const label = lines.join(', ')
    const isReviewed = message.result.reviews?.length
    const source = isReviewed ? message.sourceJobId : message.jobId
    send(label, { previousJobId: source, selectedCodes })
  }

  // 대화를 지우고 처음 상태로 돌린다.
  function reset() {
    generation++
    busy.value = false
    previousJobId = null
    messages.value = []
  }

  // 근거 자료는 이용 조건에 따라 출처 안내를 함께 보여 준다. 못 읽어도 답변에는 영향이 없다.
  async function loadSources() {
    try {
      sources.value = await getSources()
    } catch {
      sources.value = []
    }
  }

  return {
    messages,
    sources,
    busy,
    ask,
    askNew,
    chooseFact,
    chooseCode,
    chooseCodes,
    reset,
    loadSources,
  }
}
