<script setup>
// 사진에서 읽은 항목을 확인·수정한다. props: values(항목별 {value, isGuess}), disabled. 이벤트: ask(질문 글)
import { computed } from 'vue'
import { composeQuestion, FIELDS, MAX_VALUE, missingLabels } from '@/utils/photo'

const props = defineProps({
  values: { type: Object, required: true },
  disabled: { type: Boolean, default: false },
})
defineEmits(['ask'])

const missing = computed(() => missingLabels(props.values))
const question = computed(() => composeQuestion(props.values))

// 사용자가 고친 값은 더 이상 추정이 아니다.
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

<style scoped>
.review {
  margin-top: 12px;
}

p {
  margin: 0 0 8px;
  line-height: 1.6;
}

label {
  display: block;
  margin-bottom: 8px;
  font-size: 0.9rem;
}

em {
  color: var(--color-warning);
  font-style: normal;
}

textarea {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2);
  color: inherit;
  font: inherit;
  resize: vertical;
}

.missing {
  color: var(--color-warning);
  font-size: 0.9rem;
}
</style>
