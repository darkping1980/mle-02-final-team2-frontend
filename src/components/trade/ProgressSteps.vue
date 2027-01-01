<script setup>
// 답변을 준비하는 동안의 진행 단계와 경과 시간. props: progress(단계 문구 배열), startedAt(밀리초)
import { onMounted, onUnmounted, ref } from 'vue'

// progress: 서버가 알려 준 단계 문구. startedAt: 질문을 보낸 시각
const props = defineProps({
  progress: { type: Array, default: () => [] },
  startedAt: { type: Number, required: true },
})

// seconds: 지난 시간(초). 1초마다 바뀐다.
// timer: 화면에서 사라질 때 멈추려고 보관한다.
const seconds = ref(0)
let timer = null

// 서버는 단계 이름만 주므로 경과 시간은 화면에서 잰다.
function tick() {
  seconds.value = Math.floor((Date.now() - props.startedAt) / 1000)
}

// 화면에 나타나면 1초마다 시간을 세고, 사라지면 멈춘다.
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
    <!-- 받은 단계가 있으면 목록으로 보이고, 마지막 단계를 강조한다. -->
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

<style scoped lang="scss" src="./ProgressSteps.scss"></style>
