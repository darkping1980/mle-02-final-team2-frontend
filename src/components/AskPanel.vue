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
  () => {
    const last = messages.value.at(-1)
    return [messages.value.length, last?.result, last?.error]
  },
  () => {
    const latest = list.value?.lastElementChild
    const hasResult = messages.value.at(-1)?.result
    latest?.scrollIntoView({
      behavior: 'smooth',
      block: hasResult ? 'start' : 'nearest',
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

<style scoped lang="scss" src="./AskPanel.scss"></style>
