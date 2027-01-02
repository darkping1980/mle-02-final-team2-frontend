// 본문 그림. 본문에는 첨부 API 경로만 두고, 로그인 토큰으로 받아 임시 주소로 그린다.
import Image from '@tiptap/extension-image'
import { getAttachmentBlob } from '@/api/board'
import { isAttachSrc } from '@/utils/attach'

export default Image.extend({
  // 첨부 경로가 아닌 그림(외부 주소, data 주소)은 붙여넣을 때 버린다.
  parseHTML() {
    return [
      {
        tag: 'img[src]',
        getAttrs: (element) => (isAttachSrc(element.getAttribute('src')) ? null : false),
      },
    ]
  },

  // 글로 ![설명](주소) 를 쳐서 그림을 만드는 규칙은 쓰지 않는다.
  addInputRules: () => [],

  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement('figure')
      const image = document.createElement('img')
      image.alt = node.attrs.alt ?? ''
      let url = ''
      let destroyed = false
      const fail = (message) => {
        dom.textContent = message
      }
      dom.append(image)

      if (!isAttachSrc(node.attrs.src)) fail('표시할 수 없는 그림')
      else {
        getAttachmentBlob(node.attrs.src)
          .then((blob) => {
            if (destroyed) return
            url = URL.createObjectURL(blob)
            image.src = url
          })
          .catch(() => fail('삭제했거나 불러올 수 없는 그림'))
      }

      return {
        dom,
        // 화면에서 사라지면 임시 주소를 버린다.
        destroy() {
          destroyed = true
          if (url) URL.revokeObjectURL(url)
        },
      }
    }
  },
})
