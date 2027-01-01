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

// result: 답변 하나. disabled: 버튼을 잠글지. canReselect: 앞에서 고른 번호를 바꿀 수 있는지
const props = defineProps({
  result: { type: Object, required: true },
  disabled: { type: Boolean, default: false },
  canReselect: { type: Boolean, default: false },
})
// choose-fact, choose-code, choose-codes: 사용자가 고른 내용을 부모(AskPanel)에게 보낸다.
defineEmits(['choose-fact', 'choose-code', 'choose-codes'])

// body: 답변 본문을 HTML 로 바꾼 것. 아래 값들은 result 가 바뀌면 다시 계산된다.
const body = computed(() => renderMarkdown(props.result.answer || props.result.reason))
// 트리를 주지 않는 이전 AI 서버의 답은 번호 버튼으로 보인다.
const tree = computed(() => {
  const hasItems = props.result.tree?.items?.length
  return hasItems ? props.result.tree : null
})
// isAsking: 번호를 더 골라야 하는 물품이 있는지
const isAsking = computed(() => {
  const items = props.result.items
  return items?.some((item) => item.status === 'ASKING')
})
// cards: 검토 카드에 넣을 {검토 결과, 트리의 물품} 목록
const cards = computed(() => {
  const reviews = props.result.reviews ?? []
  const paired = reviews.map((review) => {
    const item = tree.value?.items.find((each) => each.id === review.itemId)
    return { review, item }
  })
  // 트리에 없는 물품의 검토는 카드로 만들지 않는다.
  return paired.filter((card) => card.item)
})
// '다시 고르기'로 트리를 열었는지. 버튼을 누를 때마다 바뀐다.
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

    <!-- 검토 결과가 있으면 카드로 보인다. -->
    <SelectedCard
      v-for="card in cards"
      :key="card.review.itemId"
      :review="card.review"
      :item="card.item"
    />
    <!-- 카드가 있으면 '다시 고르기'를 눌렀을 때만, 없으면 골라야 할 때 바로 트리를 보인다. -->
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

    <!-- 되묻는 질문이 있으면 답 버튼을 보인다. -->
    <FollowUpQuestions
      :result="result"
      :disabled="disabled"
      @choose="$emit('choose-fact', $event)"
    />

    <!-- 트리가 없는 답(이전 AI 서버)은 번호 버튼으로 고른다. -->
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

    <!-- 근거가 있을 때만 -->
    <EvidenceList v-if="result.evidence?.length" :evidence="result.evidence" />
  </div>
</template>

<style scoped src="@/assets/styles/choice.css"></style>

<style scoped lang="scss" src="./TradeAnswer.scss"></style>
