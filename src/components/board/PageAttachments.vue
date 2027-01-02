<script setup>
// 페이지 아래의 첨부 목록. 본문 그림도 여기에 나온다.
// props: attachments, canUpload, uploading, error. emit: upload(파일), remove(첨부 번호), download(첨부)
import { ACCEPT, formatSize, isImageName } from '@/utils/attach'

defineProps({
  attachments: { type: Array, required: true },
  canUpload: { type: Boolean, default: false },
  uploading: { type: Number, default: 0 },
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
          @click="confirmRemove(item)"
        >
          삭제
        </button>
      </li>
    </ul>
    <label v-if="canUpload" class="btn">
      파일 올리기
      <input type="file" class="sr-only" multiple :accept="ACCEPT" @change="choose" />
    </label>
    <span v-if="uploading" role="status" class="meta">올리는 중… ({{ uploading }})</span>
  </section>
</template>

<style scoped lang="scss" src="./PageAttachments.scss"></style>
