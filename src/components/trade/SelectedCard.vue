<script setup>
// 고른 번호 하나의 검토 카드: 번호, 분류 경로, 검토 의견, 함께 비교할 번호.
// props: review({itemId, code, verdict, reason, alternatives}), item(트리의 같은 물품)
import { computed } from 'vue'
import { findPath, formatCode } from '@/utils/codeTree'

const props = defineProps({
  review: { type: Object, required: true },
  item: { type: Object, required: true },
})

const path = computed(() => findPath(props.item.nodes, props.review.code))
const picked = computed(() => path.value.at(-1))
const alternatives = computed(() => (props.review.alternatives ?? []).map(formatCode).join(', '))
</script>

<template>
  <article class="card">
    <p class="title">{{ item.name }} · 고르신 번호</p>
    <h3>{{ picked?.code ?? formatCode(review.code) }} {{ picked?.label }}</h3>

    <p class="caption">선택한 품목분류 경로</p>
    <ol class="path">
      <li v-for="(node, depth) in path" :key="node.key" :style="{ paddingLeft: `${depth * 14}px` }">
        <span v-if="node.code">{{ node.code }} · </span>{{ node.label }}
      </li>
    </ol>

    <div v-if="review.verdict === '불일치'" class="warning" role="alert">
      <strong>알려 주신 정보와 다른 점이 있어요</strong>
      <p>{{ review.reason }}</p>
    </div>
    <p v-else-if="review.reason" class="reason">
      <strong>{{ review.verdict }}</strong> · {{ review.reason }}
    </p>
    <p v-if="alternatives" class="reason">함께 비교할 번호: {{ alternatives }}</p>
    <p class="caption">선택하신 항목이 맞는지 확인해 주세요. 관세청이 확정한 번호가 아니에요.</p>
  </article>
</template>

<style scoped>
.card {
  margin-top: 12px;
  padding: 14px 16px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-3);
  background: #fff;
  line-height: 1.6;
}

.title {
  margin: 0;
  color: var(--color-primary-dark);
  font-size: 0.85rem;
  font-weight: 600;
}

h3 {
  margin: 4px 0 10px;
  font-size: 1.1rem;
}

.caption {
  margin: 8px 0 0;
  color: var(--color-text-muted);
  font-size: 0.8rem;
}

.path {
  margin: 4px 0 0;
  padding: 0;
  list-style: none;
  font-size: 0.9rem;
}

.path li:last-child {
  color: var(--color-primary-dark);
  font-weight: 700;
}

.warning {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-2);
  background: #fef3c7;
  color: var(--color-warning);
}

.warning p {
  margin: 4px 0 0;
}

.reason {
  margin: 8px 0 0;
}
</style>
