<script setup>
// 품목분류 질문 화면의 틀: 안내 문구, 대화 목록, 사진으로 묻기, 입력창. 대화 상태와 API 호출은 useTradeChat 이 맡는다.
import { onMounted, ref, watch } from 'vue'
import PhotoPanel from '@/components/photo/PhotoPanel.vue'
import ProgressSteps from '@/components/trade/ProgressSteps.vue'
import TradeAnswer from '@/components/trade/TradeAnswer.vue'
import { useTradeChat } from '@/composables/useTradeChat'

const MAX_LENGTH = 500
const draft = ref('')
const list = ref(null)
const input = ref(null)
const { messages, sources, busy, ask, askNew, ...chat } = useTradeChat()
const { chooseFact, chooseCode, chooseCodes, reset, loadSources } = chat

onMounted(loadSources)

// 새 질문이나 답이 생기면 그 대화가 보이게 옮긴다. 긴 답변은 처음부터 읽도록 위쪽에 맞춘다.
watch(
  () => [messages.value.length, messages.value.at(-1)?.result, messages.value.at(-1)?.error],
  () => {
    const latest = list.value?.lastElementChild
    latest?.scrollIntoView({
      behavior: 'smooth',
      block: messages.value.at(-1)?.result ? 'start' : 'nearest',
    })
  },
  { flush: 'post' },
)

// 입력 칸의 글을 보내고 칸을 비운다.
function submit() {
  const question = draft.value.trim()
  if (!question || busy.value) return
  draft.value = ''
  ask(question)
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
  submit()
}

// 대화를 지우고 입력 칸으로 돌아간다.
function clear() {
  reset()
  input.value.focus()
}
</script>

<template>
  <section class="ask" aria-labelledby="ask-title">
    <div class="ask-head">
      <h2 id="ask-title">무엇이 궁금한가요?</h2>
      <button v-if="messages.length" type="button" class="reset" @click="clear">대화 지우기</button>
    </div>

    <p class="disclaimer">
      참고용 정보이며 법적 효력이 없습니다. 품목분류와 적용 세율을 확정하지 않습니다. 한국으로
      수입하는 물품만 다루고, FTA 는 한미 FTA 만 지원합니다.
    </p>

    <ol v-if="messages.length" ref="list" class="thread" aria-live="polite">
      <li v-for="message in messages" :key="message.id">
        <p class="question">{{ message.question }}</p>
        <p v-if="message.error" class="error" role="alert">{{ message.error }}</p>
        <ProgressSteps
          v-else-if="!message.result"
          :progress="message.progress"
          :started-at="message.startedAt"
        />
        <TradeAnswer
          v-else
          :result="message.result"
          :disabled="!canChoose(message)"
          :can-reselect="Boolean(message.sourceJobId)"
          @choose-fact="(fact) => chooseFact(message, fact)"
          @choose-code="(item, option) => chooseCode(message, item, option)"
          @choose-codes="(selected) => chooseCodes(message, selected)"
        />
      </li>
    </ol>

    <details v-if="sources.length" class="sources">
      <summary>자료 출처와 이용 조건</summary>
      <ul>
        <li v-for="source in sources" :key="source.key">
          {{ source.title }}<template v-if="source.notice"> · {{ source.notice }}</template>
        </li>
      </ul>
    </details>

    <PhotoPanel :disabled="busy" @ask="askNew" />

    <form class="composer" @submit.prevent="submit">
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
    <p class="voice-tip">핸드폰에서는 키보드 마이크로 말해도 돼요</p>
  </section>
</template>

<style scoped>
.ask {
  max-width: 960px;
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
  color: var(--color-text-sub);
}

.reset:hover {
  background: var(--color-primary-soft);
}

/* 대화 목록: 트리와 표가 좁은 상자에 갇히지 않게 페이지 전체가 스크롤한다 */
.thread {
  display: grid;
  gap: 24px;
  margin: 0 0 16px;
  padding: 0;
  list-style: none;
}

.thread li {
  scroll-margin-top: 16px;
  min-width: 0;
}

.question,
.error {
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
  border-radius: var(--radius-3);
  background: var(--color-primary-soft);
}

.error {
  margin-top: 12px !important;
  color: var(--color-error);
}

.disclaimer {
  margin: 0 0 16px;
  color: var(--color-text-muted);
  font-size: 0.85rem;
  line-height: 1.6;
}

.sources {
  margin: 12px 0;
  color: var(--color-text-muted);
  font-size: 0.85rem;
}

.voice-tip {
  margin: 6px 0 0;
  color: var(--color-text-muted);
  font-size: 0.85rem;
}

/* 입력창 */
.composer {
  padding: 14px 14px 12px 16px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-3);
  background: #fff;
}

.composer:focus-within {
  border-color: var(--color-primary);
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
  color: var(--color-text-muted);
}

.composer-foot {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 8px;
  color: var(--color-text-muted);
  font-size: 0.85rem;
}

.count {
  margin-left: auto;
  font-variant-numeric: tabular-nums;
}

.send {
  padding: 9px 16px;
  border: 0;
  border-radius: var(--radius-2);
  background: var(--color-primary);
  color: #fff;
  font-size: 0.95rem;
  font-weight: 600;
}

.send:hover:not(:disabled) {
  background: var(--color-primary-dark);
}

.send:disabled {
  background: var(--color-line);
  color: var(--color-text-muted);
  cursor: not-allowed;
}

button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* 모바일: 줄 바꿈 안내는 숨긴다 */
@media (max-width: 480px) {
  .composer-foot > span:first-child {
    display: none;
  }
}
</style>
