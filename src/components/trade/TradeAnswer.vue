<script setup>
// 답변 하나: 안내, 근거 등급, 본문, 되묻기, 번호 버튼, 근거.
// props: result, disabled(버튼 잠금). 이벤트: choose-fact(사실 문장), choose-code(물품, 번호)
import { computed } from 'vue'
import FollowUpQuestions from '@/components/trade/FollowUpQuestions.vue'
import { renderMarkdown } from '@/composables/markdown'

const props = defineProps({
  result: { type: Object, required: true },
  disabled: { type: Boolean, default: false },
})
defineEmits(['choose-fact', 'choose-code'])

const body = computed(() => renderMarkdown(props.result.answer || props.result.reason))
</script>

<template>
  <div class="trade-answer">
    <p v-for="notice in result.notices" :key="notice" class="notice">{{ notice }}</p>
    <p v-if="result.badge" class="badge">
      근거 등급 <strong>{{ result.badge }}</strong>
    </p>
    <!-- markdown-it 이 원문의 HTML 을 글자로 바꾸므로 v-html 을 쓸 수 있다. -->
    <div class="markdown" v-html="body"></div>

    <FollowUpQuestions
      :result="result"
      :disabled="disabled"
      @choose="$emit('choose-fact', $event)"
    />

    <template v-for="item in result.items" :key="item.itemId">
      <div v-if="item.status === 'ASKING' && item.options.length" class="follow">
        <p>{{ item.name }}: 해당하는 번호를 고를 수 있습니다.</p>
        <button
          v-for="option in item.options"
          :key="option.code"
          type="button"
          class="choice"
          :disabled="disabled"
          @click="$emit('choose-code', item, option)"
        >
          {{ option.code }} {{ option.name }}
        </button>
      </div>
    </template>

    <details v-if="result.evidence?.length" class="evidence">
      <summary>근거 {{ result.evidence.length }}건</summary>
      <ul>
        <li v-for="doc in result.evidence" :key="doc.id">{{ doc.title }} {{ doc.locator }}</li>
      </ul>
    </details>
  </div>
</template>

<style scoped src="./choice.css"></style>

<style scoped>
.trade-answer {
  margin-top: 12px;
}

.notice {
  margin: 0 0 8px;
  color: #92400e;
  font-size: 0.85rem;
  line-height: 1.6;
}

.badge {
  margin: 0 0 8px;
  color: #475569;
  font-size: 0.85rem;
}

.badge strong {
  padding: 2px 8px;
  border-radius: 999px;
  background: #e0e7ff;
  color: #3730a3;
}

/* 답변 본문: v-html 안의 요소라 :deep() 으로 꾸민다 */
.markdown {
  color: #334155;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.markdown :deep(h1),
.markdown :deep(h2),
.markdown :deep(h3) {
  margin: 16px 0 8px;
  font-size: 1.05rem;
}

.markdown :deep(p),
.markdown :deep(ul),
.markdown :deep(ol) {
  margin: 8px 0;
}

.markdown :deep(table) {
  display: block;
  max-width: 100%;
  overflow-x: auto;
  border-collapse: collapse;
}

.markdown :deep(th),
.markdown :deep(td) {
  padding: 6px 10px;
  border: 1px solid #cbd5e1;
  text-align: left;
}

.evidence {
  margin: 12px 0;
  color: #64748b;
  font-size: 0.85rem;
}
</style>
