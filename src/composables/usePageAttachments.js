// 페이지 첨부의 상태. 편집기(붙여넣기)와 첨부 목록이 같이 쓴다.
import { ref, watch } from 'vue'
import { deleteAttachment, getAttachmentBlob, getAttachments, uploadAttachment } from '@/api/board'
import { attachPath, fileError, isImageName } from '@/utils/attach'

/** boardId, pageId 는 ref. 페이지가 바뀌면 목록을 다시 받는다. */
export function usePageAttachments(boardId, pageId) {
  const attachments = ref([])
  // 올리는 중인 파일 수. 0 이 아니면 저장을 막는다.
  const uploading = ref(0)
  const attachError = ref('')

  async function load() {
    const [board, page] = [boardId.value, pageId.value]
    if (!board || !page) return
    try {
      const next = await getAttachments(board, page)
      if (page === pageId.value) attachments.value = next ?? []
    } catch (error) {
      attachError.value = error.message
    }
  }

  // 올리고 {src, fileName, isImage} 를 돌려준다. 실패하면 안내를 남기고 null
  async function upload(file) {
    const [board, page] = [boardId.value, pageId.value]
    attachError.value = fileError(file)
    if (attachError.value) return null
    uploading.value += 1
    try {
      const saved = await uploadAttachment(board, page, file)
      await load()
      // 올리는 동안 다른 페이지로 갔으면 지금 편집기에 넣지 않는다.
      if (page !== pageId.value) return null
      return {
        src: attachPath(board, page, saved.attachNo),
        fileName: saved.fileName,
        isImage: isImageName(saved.fileName),
      }
    } catch (error) {
      attachError.value = error.message
      return null
    } finally {
      uploading.value -= 1
    }
  }

  async function remove(attachNo) {
    attachError.value = ''
    try {
      await deleteAttachment(boardId.value, pageId.value, attachNo)
      await load()
    } catch (error) {
      attachError.value = error.message
    }
  }

  // 받은 내용을 임시 주소로 바꿔 원래 이름으로 저장하게 하고, 임시 주소는 바로 버린다.
  async function download(item) {
    attachError.value = ''
    try {
      const path = attachPath(boardId.value, pageId.value, item.attachNo)
      const url = URL.createObjectURL(await getAttachmentBlob(path))
      const link = document.createElement('a')
      link.href = url
      link.download = item.fileName
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      attachError.value = error.message
    }
  }

  watch(
    pageId,
    () => {
      attachments.value = []
      attachError.value = ''
      load()
    },
    { immediate: true },
  )

  return { attachments, uploading, attachError, upload, remove, download }
}
