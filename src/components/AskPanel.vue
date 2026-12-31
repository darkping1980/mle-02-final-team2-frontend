<script setup>
import { nextTick, ref } from 'vue'

// 질문을 입력하고 대화로 보여 주는 화면. 답변 API 는 아직 없어 안내 문구만 표시한다.
const MAX_LENGTH = 500
const draft = ref('')
const messages = ref([])
const list = ref(null)
const input = ref(null)
let nextId = 0

async function ask() {
  const question = draft.value.trim()
  if (!question) return
  messages.value.push({ id: nextId++, question })
  draft.value = ''
  await nextTick()
  list.value.scrollTop = list.value.scrollHeight
}

function onEnter(event) {
  // 한글 조합 중의 Enter 는 글자를 확정하는 입력이므로 보내지 않는다.
  if (event.isComposing || event.keyCode === 229) return
  event.preventDefault()
  ask()
}

function reset() {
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
        <p class="answer">
          답변 기능은 아직 연결 전입니다. 주제가 정해지면 여기에 답변과 근거가 나옵니다.
        </p>
      </li>
    </ol>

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
        <button type="submit" class="send" :disabled="!draft.trim()">질문하기</button>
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
