<script setup>
// 툴바의 색 고르기. 버튼을 누르면 색 목록이 펼쳐진다.
// props: label, colors([값, 이름]), current(지금 색). emit: pick(값), clear
import { onMounted, onUnmounted, ref } from 'vue'

defineProps({
  label: { type: String, required: true },
  colors: { type: Array, required: true },
  current: { type: String, default: null },
})
const emit = defineEmits(['pick', 'clear'])

const open = ref(false)
const root = ref(null)
const close = () => (open.value = false)

function pick(color) {
  close()
  emit('pick', color)
}
function clear() {
  close()
  emit('clear')
}

// 목록 밖을 누르면 닫는다.
const closeOutside = (event) => {
  if (!root.value?.contains(event.target)) close()
}
onMounted(() => document.addEventListener('pointerdown', closeOutside))
onUnmounted(() => document.removeEventListener('pointerdown', closeOutside))
</script>

<template>
  <div ref="root" class="picker" @keydown.esc="close">
    <button type="button" class="trigger" :aria-expanded="open" @click="open = !open">
      {{ label }}
      <span class="bar" :style="{ background: current || 'currentColor' }"></span>
    </button>
    <div v-if="open" class="menu" role="group" :aria-label="label">
      <button
        v-for="[color, name] in colors"
        :key="color"
        type="button"
        class="swatch"
        :style="{ background: color }"
        :title="name"
        :aria-label="name"
        :aria-pressed="current === color"
        @click="pick(color)"
      ></button>
      <button type="button" class="clear" @click="clear">색 지우기</button>
    </div>
  </div>
</template>

<style scoped lang="scss" src="./ColorPicker.scss"></style>
