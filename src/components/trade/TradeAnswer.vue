<script setup>
// 답변 하나: 안내, 근거 등급, 본문, 번호 고르기(트리 또는 버튼), 고른 번호 카드, 되묻기, 근거.
// props: result, disabled(버튼 잠금), canReselect(앞 선택을 바꿀 수 있는지)
// 이벤트: choose-fact(사실 문장), choose-code(물품, 번호), choose-codes({물품 id: 번호})
import { computed, ref } from 'vue'
import CodeTree from '@/components/trade/CodeTree.vue'
import EvidenceList from '@/components/trade/EvidenceList.vue'
import FollowUpQuestions from '@/components/trade/FollowUpQuestions.vue'
import SelectedCard from '@/components/trade/SelectedCard.vue'
import { renderMarkdown } from '@/utils/markdown'

const props = defineProps({
  result: { type: Object, required: true },
  disabled: { type: Boolean, default: false },
  canReselect: { type: Boolean, default: false },
})
defineEmits(['choose-fact', 'choose-code', 'choose-codes'])

const body = computed(() => renderMarkdown(props.result.answer || props.result.reason))
// 트리를 주지 않는 이전 AI 서버의 답은 번호 버튼으로 보인다.
const tree = computed(() => (props.result.tree?.items?.length ? props.result.tree : null))
const isAsking = computed(() => props.result.items?.some((item) => item.status === 'ASKING'))
const cards = computed(() =>
  (props.result.reviews ?? [])
    .map((review) => ({
      review,
      item: tree.value?.items.find((item) => item.id === review.itemId),
    }))
    .filter((card) => card.item),
)
const isReselecting = ref(false)
</script>

<template>
  <div class="trade-answer">
    <!-- 안내가 여러 줄이면 본문이 밀려서 한 줄로 접어 둔다. -->
    <details v-if="result.notices?.length" class="notices">
      <summary>
        참고용 결과이며 확정 분류가 아닙니다 · 안내 {{ result.notices.length }}건
        <span class="more">자세히</span>
      </summary>
      <ul>
        <li v-for="notice in result.notices" :key="notice">{{ notice }}</li>
      </ul>
    </details>
    <p v-if="result.badge" class="badge">
      근거 등급 <strong>{{ result.badge }}</strong>
    </p>
    <!-- markdown-it 이 원문의 HTML 을 글자로 바꾸므로 v-html 을 쓸 수 있다. -->
    <div class="markdown" v-html="body"></div>

    <SelectedCard
      v-for="card in cards"
      :key="card.review.itemId"
      :review="card.review"
      :item="card.item"
    />
    <template v-if="cards.length">
      <template v-if="canReselect">
        <button
          type="button"
          class="choice"
          :disabled="disabled"
          @click="isReselecting = !isReselecting"
        >
          {{ isReselecting ? '다시 고르기 취소' : '다시 고르기' }}
        </button>
        <CodeTree
          v-if="isReselecting"
          :tree="tree"
          :disabled="disabled"
          @submit="$emit('choose-codes', $event)"
        />
      </template>
    </template>
    <CodeTree
      v-else-if="tree && isAsking"
      :tree="tree"
      :disabled="disabled"
      @submit="$emit('choose-codes', $event)"
    />

    <FollowUpQuestions
      :result="result"
      :disabled="disabled"
      @choose="$emit('choose-fact', $event)"
    />

    <template v-for="item in tree ? [] : result.items" :key="item.itemId">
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

    <EvidenceList v-if="result.evidence?.length" :evidence="result.evidence" />
  </div>
</template>

<style scoped src="@/assets/styles/choice.css"></style>

<style scoped>
.trade-answer {
  margin-top: 12px;
}

.notices {
  margin: 0 0 8px;
  color: var(--color-warning);
  font-size: 0.85rem;
  line-height: 1.6;
}

.notices summary {
  cursor: pointer;
}

.notices ul {
  margin: 6px 0 0;
  padding-left: 18px;
}

.more {
  margin-left: 4px;
  text-decoration: underline;
}

.badge {
  margin: 0 0 8px;
  color: var(--color-text-sub);
  font-size: 0.85rem;
}

.badge strong {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--color-primary-soft);
  color: var(--color-primary-dark);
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
  border: 1px solid var(--color-border);
  text-align: left;
}
</style>
