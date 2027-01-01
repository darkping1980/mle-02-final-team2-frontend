<script setup>
// 사진에서 읽은 항목을 확인·수정한다. props: values(항목별 {value, isGuess}), disabled. 이벤트: ask(질문 글)
import { computed } from 'vue'
import { composeQuestion, FIELDS, MAX_VALUE, missingLabels } from '@/utils/photo'

// values: 사진에서 읽은 항목. 부모(PhotoPanel)가 넘기고, 여기서 고치면 그 값이 바뀐다.
// disabled: 질문을 처리하는 중인지
const props = defineProps({
  values: { type: Object, required: true },
  disabled: { type: Boolean, default: false },
})
// ask: 만든 질문 글을 부모에게 보낸다.
defineEmits(['ask'])

// missing: 비어 있는 필수 항목 이름. question: 보낼 질문 글
// 둘 다 values 가 바뀌면 다시 계산된다.
const missing = computed(() => missingLabels(props.values))
const question = computed(() => composeQuestion(props.values))

// 칸의 글을 고칠 때마다 실행된다. 사용자가 고친 값은 더 이상 추정이 아니다.
function onEdit(field, event) {
  field.value = event.target.value
  field.isGuess = false
}
</script>

<template>
  <div class="review">
    <p>
      <strong>읽은 내용을 확인해 주세요.</strong> 글자를 잘못 읽거나 지어낼 수 있으니 틀린 곳은 고쳐
      주세요.
    </p>
    <!-- 항목마다 입력 칸 하나 -->
    <label v-for="field in FIELDS" :key="field.name">
      <span>
        {{ field.label }}
        <em v-if="values[field.name].isGuess">(사진으로 추정)</em>
      </span>
      <textarea
        rows="2"
        :value="values[field.name].value"
        :maxlength="MAX_VALUE"
        @input="onEdit(values[field.name], $event)"
      ></textarea>
    </label>
    <!-- 빠진 항목이 있으면 알려 주되, 질문은 막지 않는다. -->
    <p v-if="missing.length" class="missing">
      {{ missing.join(', ') }} 정보가 없어요. 아는 대로 적어 주면 더 정확해요.
    </p>
    <button
      type="button"
      class="choice"
      :disabled="disabled || !question"
      @click="$emit('ask', question)"
    >
      이 내용으로 질문하기
    </button>
  </div>
</template>

<style scoped src="@/assets/styles/choice.css"></style>

<style scoped lang="scss" src="./PhotoReview.scss"></style>
