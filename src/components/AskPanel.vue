<script setup>
import { nextTick, onUnmounted, ref } from 'vue'
import requestClient from '@/composables/requestClient'
import { errorText, followUps, runTradeJob } from '@/composables/tradeJob'

// 질문을 입력하고 답변과 근거를 대화로 보여 주는 화면. 답변은 작업을 접수한 뒤 끝날 때까지 확인한다.
const MAX_LENGTH = 500
const draft = ref('')
const messages = ref([])
const sources = ref([])
const busy = ref(false)
const list = ref(null)
const input = ref(null)
let nextId = 0
// 대화를 지우거나 화면을 벗어나면 번호를 올려, 진행 중인 확인을 버린다.
let generation = 0
// 되묻는 중이면 다음 입력은 앞 작업에 대한 답이다.
let previousJobId = null

onUnmounted(() => generation++)

// 화면을 다시 그린 뒤 대화 끝으로 스크롤한다.
async function scrollToEnd() {
  await nextTick()
  if (list.value) list.value.scrollTop = list.value.scrollHeight
}

// label 을 내 말풍선으로 보이고 payload 로 작업을 접수해 끝날 때까지 확인한다. 실패하면 말풍선에 오류를 적는다.
async function send(label, payload) {
  if (busy.value) return
  busy.value = true
  const mine = generation
  messages.value.push({ id: nextId++, question: label, progress: '', result: null, error: '' })
  const message = messages.value.at(-1)
  scrollToEnd()

  try {
    const done = await runTradeJob(requestClient, payload, {
      onProgress: (progress) => (message.progress = progress.at(-1) ?? ''),
      isCancelled: () => mine !== generation,
    })
    if (!done) return
    message.result = done.result
    previousJobId = done.result?.needsMoreFacts ? done.jobId : null
    message.jobId = done.jobId
    loadSources()
  } catch (error) {
    if (mine !== generation) return
    message.error = errorText(error)
  }
  busy.value = false
  scrollToEnd()
}

// 근거 자료는 이용 조건에 따라 출처 안내를 함께 보여 준다. 못 읽어도 답변은 그대로 둔다.
async function loadSources() {
  if (sources.value.length) return
  try {
    sources.value = await requestClient.get('/api/trade/sources')
  } catch {
    sources.value = []
  }
}

// 입력 칸의 글을 보낸다. 되묻는 중이면 앞 작업의 답으로 보낸다.
function ask() {
  const question = draft.value.trim()
  if (!question || busy.value) return
  draft.value = ''
  send(question, previousJobId ? { question, previousJobId } : { question })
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

// 되묻기 버튼은 마지막 답변에서만 누를 수 있다.
function canChoose(message) {
  return !busy.value && message === messages.value.at(-1)
}

// Enter 로 보낸다. Shift + Enter 는 줄 바꿈이라 여기 오지 않는다.
function onEnter(event) {
  // 한글 조합 중의 Enter 는 글자를 확정하는 입력이므로 보내지 않는다.
  if (event.isComposing || event.keyCode === 229) return
  event.preventDefault()
  ask()
}

// 대화를 지우고 입력 칸으로 돌아간다.
function reset() {
  generation++
  busy.value = false
  previousJobId = null
  messages.value = []
  input.value.focus()
}
</script>

<template>
  <section class="ask" aria-labelledby="ask-title">
    <div class="ask-head">
      <h2 id="ask-title">무엇이 궁금한가요?</h2>
      <button v-if="messages.length" type="button" class="reset" @click="reset">대화 지우기</button>
    </div>

    <ol v-if="messages.length" ref="list" class="thread" aria-live="polite">
      <li v-for="message in messages" :key="message.id">
        <p class="question">{{ message.question }}</p>
        <p v-if="message.error" class="answer error" role="alert">{{ message.error }}</p>
        <p v-else-if="!message.result" class="answer">
          답변을 준비하고 있습니다. {{ message.progress }}
        </p>
        <template v-else>
          <p v-for="notice in message.result.notices" :key="notice" class="notice">{{ notice }}</p>
          <p class="answer">{{ message.result.answer || message.result.reason }}</p>

          <div v-for="follow in followUps(message.result)" :key="follow.id" class="follow">
            <p>{{ follow.text }}</p>
            <button
              v-for="fact in follow.facts"
              :key="fact"
              type="button"
              class="choice"
              :disabled="!canChoose(message)"
              @click="chooseFact(message, fact)"
            >
              {{ fact }}
            </button>
          </div>

          <template v-for="item in message.result.items" :key="item.itemId">
            <div v-if="item.status === 'ASKING' && item.options.length" class="follow">
              <p>{{ item.name }}: 해당하는 번호를 고를 수 있습니다.</p>
              <button
                v-for="option in item.options"
                :key="option.code"
                type="button"
                class="choice"
                :disabled="!canChoose(message)"
                @click="chooseCode(message, item, option)"
              >
                {{ option.code }} {{ option.name }}
              </button>
            </div>
          </template>

          <details v-if="message.result.evidence?.length" class="evidence">
            <summary>근거 {{ message.result.evidence.length }}건</summary>
            <ul>
              <li v-for="doc in message.result.evidence" :key="doc.id">
                {{ doc.title }} {{ doc.locator }}
              </li>
            </ul>
          </details>
        </template>
      </li>
    </ol>

    <details v-if="messages.length && sources.length" class="evidence">
      <summary>자료 출처와 이용 조건</summary>
      <ul>
        <li v-for="source in sources" :key="source.key">
          {{ source.title }}<template v-if="source.notice"> · {{ source.notice }}</template>
        </li>
      </ul>
    </details>

    <form class="composer" @submit.prevent="ask">
      <label class="sr-only" for="ask-input">질문</label>
      <textarea
        id="ask-input"
        ref="input"
        v-model="draft"
        rows="2"
        :maxlength="MAX_LENGTH"
        placeholder="질문을 입력하세요"
        @keydown.enter.exact="onEnter"
      ></textarea>
      <div class="composer-foot">
        <span>Shift + Enter로 줄 바꿈</span>
        <span class="count">{{ draft.length }} / {{ MAX_LENGTH }}</span>
        <button type="submit" class="send" :disabled="busy || !draft.trim()">질문하기</button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.ask {
  max-width: 720px;
  margin: 40px auto 0;
  text-align: left;
}

.ask-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 36px;
  margin-bottom: 12px;
}

h2 {
  margin: 0;
  font-size: 1.25rem;
}

button {
  font: inherit;
  cursor: pointer;
}

.reset {
  padding: 6px 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #475569;
}

.reset:hover {
  background: #e0e7ff;
}

/* 대화 목록: 길어지면 안에서만 스크롤한다 */
.thread {
  display: grid;
  gap: 24px;
  max-height: 46vh;
  margin: 0 0 16px;
  padding: 4px 4px 4px 0;
  overflow-y: auto;
  list-style: none;
}

.thread p {
  margin: 0;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.question {
  width: fit-content;
  max-width: 85%;
  margin-left: auto !important;
  padding: 10px 14px;
  border-radius: 12px;
  background: #e0e7ff;
}

.answer {
  margin-top: 12px !important;
  color: #475569;
}

/* 되묻기, 안내, 근거 */
.error {
  color: #b91c1c !important;
}

.notice {
  margin-top: 12px !important;
  color: #92400e;
  font-size: 0.85rem;
}

.follow {
  margin-top: 12px;
}

.choice {
  margin: 8px 8px 0 0;
  padding: 7px 12px;
  border: 1px solid #c7d2fe;
  border-radius: 8px;
  background: #fff;
  color: #3730a3;
  text-align: left;
}

.choice:disabled {
  border-color: #e2e8f0;
  color: #64748b;
  cursor: not-allowed;
}

.evidence {
  margin: 12px 0;
  color: #64748b;
  font-size: 0.85rem;
}

/* 입력창 */
.composer {
  padding: 14px 14px 12px 16px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  background: #fff;
}

.composer:focus-within {
  border-color: #4338ca;
  outline: 2px solid #c7d2fe;
}

textarea {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: 1.6;
  resize: none;
}

textarea::placeholder {
  color: #64748b;
}

.composer-foot {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 8px;
  color: #64748b;
  font-size: 0.85rem;
}

.count {
  margin-left: auto;
  font-variant-numeric: tabular-nums;
}

.send {
  padding: 9px 16px;
  border: 0;
  border-radius: 8px;
  background: #4338ca;
  color: #fff;
  font-size: 0.95rem;
  font-weight: 600;
}

.send:hover:not(:disabled) {
  background: #3730a3;
}

.send:disabled {
  background: #e2e8f0;
  color: #64748b;
  cursor: not-allowed;
}

button:focus-visible {
  outline: 2px solid #4338ca;
  outline-offset: 2px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* 모바일: 줄 바꿈 안내는 숨긴다 */
@media (max-width: 480px) {
  .composer-foot > span:first-child {
    display: none;
  }
}
</style>
