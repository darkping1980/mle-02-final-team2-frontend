<script setup>
// 페이지 아래의 첨부 목록. 본문 그림도 여기에 나온다.
// props: attachments, canUpload, uploads(올리는 중), removing(삭제 중 기록), error. emit: upload(파일), remove(첨부 번호), download(첨부)
import { ACCEPT, formatSize, isImageName } from '@/utils/attach'

defineProps({
  attachments: { type: Array, required: true },
  canUpload: { type: Boolean, default: false },
  uploads: { type: Array, required: true },
  removing: { type: Object, required: true },
  error: { type: String, default: '' },
})
const emit = defineEmits(['upload', 'remove', 'download'])

// 같은 파일을 다시 고를 수 있게 값을 비운다.
function choose(event) {
  Array.from(event.target.files).forEach((file) => emit('upload', file))
  event.target.value = ''
}

function confirmRemove(item) {
  if (window.confirm(`'${item.fileName}' 첨부를 삭제할까요?`)) emit('remove', item.attachNo)
}
</script>

<template>
  <section class="attachments">
    <h2>
      첨부 <span class="meta">{{ attachments.length || '' }}</span>
    </h2>
    <p v-if="error" role="alert" class="error">{{ error }}</p>
    <p v-if="!attachments.length" class="meta">첨부한 파일이 없습니다.</p>
    <ul v-else>
      <li v-for="item in attachments" :key="item.attachNo">
        <button type="button" class="link" @click="$emit('download', item)">
          {{ item.fileName }}
        </button>
        <span class="meta info">
          {{ isImageName(item.fileName) ? '그림 · ' : '' }}{{ formatSize(item.fileSize) }} ·
          {{ item.createUserNm || '회원' }}
        </span>
        <button
          v-if="item.canDelete"
          type="button"
          class="link remove"
          :class="{ 'is-busy': removing.has(item.attachNo) }"
          :disabled="removing.has(item.attachNo)"
          @click="confirmRemove(item)"
        >
          삭제
        </button>
      </li>
    </ul>
    <!-- 올리는 중인 파일의 진행률. 다 보낸 뒤에는 서버가 저장하는 시간이 남는다. -->
    <ul v-if="uploads.length" class="uploads" aria-live="polite">
      <li v-for="item in uploads" :key="item.key">
        <span>{{ item.name }}</span>
        <progress max="100" :value="item.percent"></progress>
        <span class="meta">{{ item.percent < 100 ? `${item.percent}%` : '저장 중…' }}</span>
      </li>
    </ul>
    <label v-if="canUpload" class="btn" :class="{ 'is-busy': uploads.length }">
      파일 올리기
      <input
        type="file"
        class="sr-only"
        multiple
        :accept="ACCEPT"
        :disabled="uploads.length > 0"
        @change="choose"
      />
    </label>
  </section>
</template>

<style scoped lang="scss" src="./PageAttachments.scss"></style>
