<script setup>
// 답변을 준비하는 동안의 진행 단계와 경과 시간. props: progress(단계 문구 배열), startedAt(밀리초)
import { onMounted, onUnmounted, ref } from 'vue'

const props = defineProps({
  progress: { type: Array, default: () => [] },
  startedAt: { type: Number, required: true },
})

const seconds = ref(0)
let timer = null

// 서버는 단계 이름만 주므로 경과 시간은 화면에서 잰다.
function tick() {
  seconds.value = Math.floor((Date.now() - props.startedAt) / 1000)
}

onMounted(() => {
  tick()
  timer = setInterval(tick, 1000)
})
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div class="progress">
    <p class="progress-title">
      답변을 준비하고 있습니다. <span aria-hidden="true">{{ seconds }}초 지남</span>
    </p>
    <ol v-if="progress.length">
      <li
        v-for="(step, index) in progress"
        :key="index"
        :class="{ now: index === progress.length - 1 }"
      >
        {{ step }}
      </li>
    </ol>
  </div>
</template>

<style scoped>
.progress {
  margin-top: 12px;
  color: var(--color-text-sub);
}

.progress-title {
  margin: 0;
}

ol {
  margin: 8px 0 0;
  padding-left: 20px;
  color: var(--color-text-muted);
  font-size: 0.85rem;
}

/* 지금 하고 있는 단계 */
li.now {
  color: var(--color-primary-dark);
  font-weight: 600;
}
</style>
