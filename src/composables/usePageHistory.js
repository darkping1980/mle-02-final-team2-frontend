// 페이지 버전 이력의 상태.
import { ref } from 'vue'
import { getVersion, getVersions } from '@/api/board'

/** 이력 목록과 고른 버전. boardId, pageId 는 컴포넌트가 살아 있는 동안 바뀌지 않는다. */
export function usePageHistory(boardId, pageId) {
  const versions = ref([])
  // 미리 보는 버전의 내용. 안 골랐으면 null
  const selected = ref(null)
  const errorMessage = ref('')
  const loading = ref(true)
  // 불러오는 중인 버전 번호. 없으면 0
  const opening = ref(0)

  async function run(task) {
    errorMessage.value = ''
    try {
      await task()
    } catch (error) {
      errorMessage.value = error.message
    }
  }

  const load = () =>
    run(async () => {
      versions.value = (await getVersions(boardId, pageId)) ?? []
    }).then(() => (loading.value = false))

  const select = async (versionNo) => {
    if (opening.value) return
    opening.value = versionNo
    await run(async () => {
      selected.value = await getVersion(boardId, pageId, versionNo)
    })
    opening.value = 0
  }

  return { versions, selected, loading, opening, errorMessage, load, select }
}
