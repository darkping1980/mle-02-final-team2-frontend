<script setup>
// 고른 번호 하나의 검토 카드: 번호, 분류 경로, 검토 의견, 함께 비교할 번호.
// props: review({itemId, code, verdict, reason, alternatives}), item(트리의 같은 물품)
import { computed } from 'vue'
import { findPath, formatCode } from '@/utils/codeTree'

// review: 서버가 검토한 결과. item: 트리에서 같은 물품. 부모(TradeAnswer)가 넘긴다.
const props = defineProps({
  review: { type: Object, required: true },
  item: { type: Object, required: true },
})

// path: 맨 위부터 고른 번호까지의 줄들. picked: 그중 마지막 줄
// 아래 값들은 review 나 item 이 바뀌면 다시 계산된다.
const path = computed(() => findPath(props.item.nodes, props.review.code))
const picked = computed(() => path.value.at(-1))
// 트리에서 찾은 번호. 없으면 검토 결과의 숫자를 같은 모양으로 바꿔 쓴다.
const pickedCode = computed(() => picked.value?.code ?? formatCode(props.review.code))
// 함께 비교할 번호를 "0000.00-0000, …" 글로 만든다.
const alternatives = computed(() => {
  const codes = props.review.alternatives ?? []
  const formatted = codes.map(formatCode)
  return formatted.join(', ')
})
</script>

<template>
  <article class="card">
    <p class="title">{{ item.name }} · 고르신 번호</p>
    <h3>{{ pickedCode }} {{ picked?.label }}</h3>

    <p class="caption">선택한 품목분류 경로</p>
    <!-- 분류 경로. 단계가 깊을수록 들여 쓴다. -->
    <ol class="path">
      <li v-for="(node, depth) in path" :key="node.key" :style="{ paddingLeft: `${depth * 14}px` }">
        <span v-if="node.code">{{ node.code }} · </span>{{ node.label }}
      </li>
    </ol>

    <!-- 정보가 서로 어긋나면 경고 상자, 그 밖에는 검토 의견 한 줄 -->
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

<style scoped lang="scss" src="./SelectedCard.scss"></style>
