<script setup>
// 되묻는 질문과 답 버튼. props: result(답변 결과), disabled. 이벤트: choose(사실 문장)
import { computed } from 'vue'
import { followUps } from '@/api/tradeJob'

// result: 답변 결과. disabled: 지금은 누를 수 없으면 true. 부모(TradeAnswer)가 넘긴다.
const props = defineProps({
  result: { type: Object, required: true },
  disabled: { type: Boolean, default: false },
})
// choose: 고른 사실 문장을 부모에게 보낸다.
defineEmits(['choose'])

// 되묻는 질문 목록. result 가 바뀌면 다시 계산된다.
const questions = computed(() => followUps(props.result))
</script>

<template>
  <div v-for="follow in questions" :key="follow.id" class="follow">
    <p>{{ follow.text }}</p>
    <button
      v-for="fact in follow.facts"
      :key="fact"
      type="button"
      class="choice"
      :disabled="disabled"
      @click="$emit('choose', fact)"
    >
      {{ fact }}
    </button>
  </div>
</template>

<style scoped src="@/assets/styles/choice.css"></style>
