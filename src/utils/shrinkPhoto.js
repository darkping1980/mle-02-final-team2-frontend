// 브라우저에서 사진을 돌리고 줄여 JPEG 로 다시 저장한다. 다시 그리므로 위치 정보(EXIF)가 남지 않는다.
import { MAX_BYTES, MAX_SIDE, targetSize } from '@/utils/photo'

// JPEG 품질. 900KB 를 넘으면 다음 단계로 낮춰 다시 저장한다.
const QUALITIES = [0.85, 0.75, 0.65, 0.5]

// canvas 의 그림을 JPEG 파일(Blob)로 만든다.
function toJpeg(canvas, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
}

/**
 * file 을 rotation(0·90·180·270도) 만큼 돌린 900KB 이하 JPEG 로 바꾼다.
 * 브라우저가 열 수 없는 형식(PC 의 HEIC 등)이면 예외를 던진다.
 */
export async function shrinkPhoto(file, rotation = 0) {
  // from-image: 카메라가 기록한 방향대로 세운 뒤 사용자가 돌린 만큼 더 돌린다.
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  const isSideways = rotation % 180 !== 0

  for (let side = MAX_SIDE; ; side = Math.round(side * 0.8)) {
    const size = targetSize(image.width, image.height, side)
    canvas.width = isSideways ? size.height : size.width
    canvas.height = isSideways ? size.width : size.height
    // 투명한 PNG 가 검게 변하지 않게 흰 바탕을 먼저 칠한다.
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.translate(canvas.width / 2, canvas.height / 2)
    context.rotate((rotation * Math.PI) / 180)
    context.drawImage(image, -size.width / 2, -size.height / 2, size.width, size.height)

    for (const quality of QUALITIES) {
      const blob = await toJpeg(canvas, quality)
      if (blob.size <= MAX_BYTES) {
        image.close()
        return blob
      }
    }
  }
}
