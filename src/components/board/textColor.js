// 편집기의 글자색·배경색. Tiptap 확장을 그대로 쓰되, 읽고 그릴 때 safeColor 를 통과한 값만 남긴다.
// 붙여넣은 style 의 다른 속성은 이 확장이 읽지 않아 버려진다.
import { getStyleProperty } from '@tiptap/core'
import { BackgroundColor, Color, TextStyle } from '@tiptap/extension-text-style'
import { safeColor } from '../../utils/color.js'

// name: 글자 표시(textStyle)의 속성 이름. property: CSS 속성 이름
function safeStyle(extension, name, property) {
  return extension.extend({
    addGlobalAttributes() {
      const attribute = {
        default: null,
        parseHTML: (element) => safeColor(getStyleProperty(element, property)),
        renderHTML: (attributes) => {
          const color = safeColor(attributes[name])
          return color ? { style: `${property}: ${color}` } : {}
        },
      }
      return [{ types: this.options.types, attributes: { [name]: attribute } }]
    },
  })
}

export const colorExtensions = [
  TextStyle,
  safeStyle(Color, 'color', 'color'),
  safeStyle(BackgroundColor, 'backgroundColor', 'background-color'),
]
