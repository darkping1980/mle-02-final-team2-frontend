// 고른 사진의 상태와 읽기 흐름. 사진은 한 장씩 차례로 보내고 서버에 남기지 않는다.
import { computed, onUnmounted, ref } from 'vue'
import { readPhoto } from '@/api/trade'
import { mergeFields, pickPhotos } from '@/utils/photo'
import { shrinkPhoto } from '@/utils/shrinkPhoto'
import { errorText } from '@/api/tradeJob'

const UNSUPPORTED = '이 사진은 브라우저가 열 수 없어요. JPG 로 바꿔 올려 주세요.'

/**
 * 사진 목록과 읽은 항목을 돌려준다.
 * 부르는 API: POST /api/trade/photos (본문은 JPEG 한 장)
 */
export function usePhotos() {
  // 사진 한 장은 {id, file, url, rotation, result}. 읽으면 result 가 채워진다.
  const photos = ref([])
  // 읽는 중인 순번. 0 이면 읽고 있지 않다.
  const readingNo = ref(0)
  const readingTotal = ref(0)
  const error = ref('')
  // 모두 읽기 전에는 null
  const values = ref(null)
  let nextId = 0

  // 읽는 중인지. readingNo 가 바뀌면 다시 계산된다.
  const isReading = computed(() => readingNo.value > 0)

  // 화면에서 사라질 때 미리보기용 임시 주소를 정리한다.
  onUnmounted(() => photos.value.forEach((photo) => URL.revokeObjectURL(photo.url)))

  // 남은 자리만큼 사진을 더한다.
  function add(files) {
    for (const file of pickPhotos(files, photos.value.length)) {
      photos.value.push({
        id: nextId++,
        file,
        url: URL.createObjectURL(file),
        rotation: 0,
        result: null,
      })
    }
    values.value = null
    error.value = ''
  }

  // '지우기' 버튼을 누르면 실행된다. 읽은 결과도 다시 만들어야 해서 values 를 비운다.
  function remove(photo) {
    URL.revokeObjectURL(photo.url)
    photos.value = photos.value.filter((each) => each.id !== photo.id)
    values.value = null
    error.value = ''
  }

  // 시계 방향으로 90도 돌린다. 방향이 바뀌면 다시 읽어야 한다.
  function rotate(photo) {
    photo.rotation = (photo.rotation + 90) % 360
    photo.result = null
    values.value = null
  }

  // 아직 읽지 않은 사진을 차례로 보낸다. 실패하면 멈추고, 읽은 것은 남겨 다시 누를 때 건너뛴다.
  async function read() {
    const waiting = photos.value.filter((photo) => !photo.result)
    readingTotal.value = photos.value.length
    error.value = ''
    for (const photo of waiting) {
      readingNo.value = photos.value.indexOf(photo) + 1
      let blob
      try {
        blob = await shrinkPhoto(photo.file, photo.rotation)
      } catch {
        error.value = `${readingNo.value}번 사진: ${UNSUPPORTED}`
        break
      }
      try {
        photo.result = await readPhoto(blob)
      } catch (failure) {
        error.value = `${readingNo.value}번 사진: ${errorText(failure)}`
        break
      }
    }
    readingNo.value = 0
    if (!error.value) values.value = mergeFields(photos.value.map((photo) => photo.result))
  }

  // 질문을 보낸 뒤 사진과 결과를 모두 비운다.
  function clear() {
    photos.value.forEach((photo) => URL.revokeObjectURL(photo.url))
    photos.value = []
    values.value = null
    error.value = ''
  }

  return {
    photos,
    readingNo,
    readingTotal,
    isReading,
    error,
    values,
    add,
    remove,
    rotate,
    read,
    clear,
  }
}
