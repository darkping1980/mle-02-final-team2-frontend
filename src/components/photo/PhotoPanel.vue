<script setup>
// 사진으로 묻기: 촬영·앨범·파일·끌어다 놓기, 미리보기(돌리기·지우기), 읽은 내용 확인·수정.
// props: disabled(질문 진행 중). 이벤트: ask(질문 글). API 호출은 usePhotos 가 맡는다.
import { computed, ref } from 'vue'
import PhotoReview from '@/components/photo/PhotoReview.vue'
import { MAX_PHOTOS } from '@/utils/photo'
import { usePhotos } from '@/composables/usePhotos'

defineProps({
  disabled: { type: Boolean, default: false },
})
const emit = defineEmits(['ask'])

const { photos, readingNo, readingTotal, isReading, error, values, ...actions } = usePhotos()
// 손가락으로 누르는 기기에만 촬영 버튼을 보인다.
const isPhone = window.matchMedia('(pointer: coarse)').matches
const isDragging = ref(false)
const isFull = computed(() => photos.value.length >= MAX_PHOTOS)
const hasUnread = computed(() => photos.value.some((photo) => !photo.result))
const unreadable = computed(() =>
  photos.value
    .map((photo, index) => (photo.result?.photoKind === 'UNREADABLE' ? index + 1 : 0))
    .filter(Boolean),
)

// 같은 파일을 다시 고를 수 있게 입력 값을 비운다.
function onPick(event) {
  actions.add(event.target.files)
  event.target.value = ''
}

function onDrop(event) {
  isDragging.value = false
  if (!isReading.value) actions.add(event.dataTransfer.files)
}

function onAsk(question) {
  actions.clear()
  emit('ask', question)
}
</script>

<template>
  <section
    class="photo"
    :class="{ dragging: isDragging }"
    aria-label="사진으로 묻기"
    @dragover.prevent="isDragging = true"
    @dragleave.self="isDragging = false"
    @drop.prevent="onDrop"
  >
    <div class="pickers">
      <label v-if="isPhone" class="choice" :class="{ off: isFull || isReading }">
        사진 찍기
        <input
          type="file"
          accept="image/*"
          capture="environment"
          :disabled="isFull || isReading"
          @change="onPick"
        />
      </label>
      <label class="choice" :class="{ off: isFull || isReading }">
        {{ isPhone ? '앨범에서 고르기' : '사진 파일 올리기' }}
        <input
          type="file"
          accept="image/*,.heic,.heif"
          multiple
          :disabled="isFull || isReading"
          @change="onPick"
        />
      </label>
      <span class="tip">
        설명서·라벨·물품 사진, 최대 {{ MAX_PHOTOS }}장
        <template v-if="!isPhone"> · 여기로 끌어다 놓아도 돼요</template>
      </span>
    </div>

    <template v-if="photos.length">
      <ul class="previews">
        <li v-for="(photo, index) in photos" :key="photo.id">
          <div class="frame">
            <img
              :src="photo.url"
              :alt="`${index + 1}번 사진`"
              :style="{ transform: `rotate(${photo.rotation}deg)` }"
            />
          </div>
          <button type="button" class="choice" :disabled="isReading" @click="actions.rotate(photo)">
            돌리기
          </button>
          <button type="button" class="choice" :disabled="isReading" @click="actions.remove(photo)">
            지우기
          </button>
        </li>
      </ul>
      <p class="tip">
        글자가 바로 보이게 돌려 주세요. 거꾸로거나 누운 글자는 틀리게 읽을 수 있어요. 얼굴이나 개인
        정보가 없는 사진을 써 주세요. 사진은 저장하지 않습니다.
      </p>
      <button
        v-if="hasUnread || !values"
        type="button"
        class="choice"
        :disabled="isReading || disabled"
        @click="actions.read"
      >
        {{ isReading ? `${readingNo}/${readingTotal} 읽는 중` : '사진에서 글 읽기' }}
      </button>
    </template>

    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-if="values && unreadable.length" class="error">
      {{ unreadable.join(', ') }}번 사진은 알아보지 못했어요. 가까이서 다시 찍거나 아래에 직접 적어
      주세요.
    </p>
    <PhotoReview v-if="values" :values="values" :disabled="disabled" @ask="onAsk" />
  </section>
</template>

<style scoped src="@/assets/styles/choice.css"></style>

<style scoped>
.photo {
  margin: 12px 0;
  padding: 0 12px 10px;
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-3);
}

/* 파일을 끌어온 동안 */
.dragging {
  border-color: var(--color-primary);
  background: #eef2ff;
}

.pickers {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: var(--space-2);
}

/* 파일 입력은 숨기고 이름표를 버튼처럼 쓴다. 키보드 초점은 남긴다. */
label {
  position: relative;
  display: inline-block;
}

label input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

label:focus-within {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.off {
  border-color: var(--color-line);
  color: var(--color-text-muted);
  cursor: not-allowed;
}

.tip {
  margin: 8px 0 0;
  color: var(--color-text-muted);
  font-size: 0.85rem;
  line-height: 1.6;
}

.previews {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
}

/* 정사각형 틀이라 90도 돌려도 밖으로 나가지 않는다 */
.frame {
  width: 150px;
  height: 150px;
  border-radius: var(--radius-2);
  background: #f1f5f9;
}

img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.error {
  margin: 8px 0 0;
  color: var(--color-error);
  font-size: 0.9rem;
}
</style>
