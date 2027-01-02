<script setup>
// Tiptap 편집기. 본문은 Tiptap JSON 문자열로 주고받고 HTML 문자열은 쓰지 않는다.
// props: content(처음 내용), editable, upload(파일 → {src, fileName, isImage} 또는 null)
// emit: change(바뀐 JSON 문자열)
// content 가 바뀌어도 따라가지 않는다. 부모가 key 를 바꿔 다시 만든다.
import { EditorContent, useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { TableKit } from '@tiptap/extension-table'
import AttachImage from './attachImage'
import ColorPicker from './ColorPicker.vue'
import { useKeyboardInset } from '@/composables/useKeyboardInset'
import { colorExtensions } from './textColor'
import { BACKGROUND_COLORS, TEXT_COLORS } from '@/utils/color'
import { isFileOnly } from '@/utils/pageContent'

const props = defineProps({
  content: { type: String, required: true },
  editable: { type: Boolean, default: false },
  upload: { type: Function, default: null },
})
const emit = defineEmits(['change'])

// 좁은 화면에서는 도구 모음을 아래에 고정하므로 키보드 높이만큼 올린다.
const keyboard = useKeyboardInset()

// 글 없이 파일만 붙여넣거나 끌어놓으면 올린다. 브라우저가 파일을 넣거나 여는 기본 동작은 막는다.
function takeFiles(view, event, data, isDrop) {
  // 본문 안에서 끌어 옮기는 것은 편집기에 맡긴다.
  if (view.dragging || !isFileOnly(data)) return false
  event.preventDefault()
  if (!props.editable || !props.upload) return true
  if (isDrop) {
    const at = view.posAtCoords({ left: event.clientX, top: event.clientY })
    if (at) editor.value.commands.setTextSelection(at.pos)
  }
  addFiles(Array.from(data.files))
  return true
}

// 그림은 올린 뒤 본문에 넣는다. 다른 파일은 첨부 목록에만 생긴다.
async function addFiles(files) {
  for (const file of files) {
    const saved = await props.upload(file)
    if (saved?.isImage && !editor.value.isDestroyed) {
      const image = { type: 'image', attrs: { src: saved.src, alt: saved.fileName } }
      editor.value.commands.insertContentAt(editor.value.state.selection.to, image)
    }
  }
}

// 편집기. 화면에서 사라질 때 useEditor 가 정리한다.
const editor = useEditor({
  content: JSON.parse(props.content),
  editable: props.editable,
  // 읽는 중에는 링크를 새 창으로 열고, 편집 중에는 눌러도 이동하지 않는다.
  extensions: [
    StarterKit.configure({ link: { openOnClick: !props.editable } }),
    // 넓은 표는 감싼 상자 안에서 가로로 스크롤한다.
    TableKit.configure({ table: { resizable: false, renderWrapper: true } }),
    AttachImage,
    ...colorExtensions,
  ],
  editorProps: {
    handleDOMEvents: {
      paste: (view, event) => takeFiles(view, event, event.clipboardData, false),
      drop: (view, event) => takeFiles(view, event, event.dataTransfer, true),
    },
  },
  onUpdate: ({ editor: current }) => emit('change', JSON.stringify(current.getJSON())),
})

// 도구 모음. 묶음마다 구분선을 둔다: [표시, 설명, 켜져 있는지 볼 이름과 옵션, 실행할 명령]
const toolGroups = [
  [
    ['H1', '제목 1', ['heading', { level: 1 }], (c) => c.toggleHeading({ level: 1 })],
    ['H2', '제목 2', ['heading', { level: 2 }], (c) => c.toggleHeading({ level: 2 })],
    ['H3', '제목 3', ['heading', { level: 3 }], (c) => c.toggleHeading({ level: 3 })],
  ],
  [
    ['B', '굵게', ['bold'], (c) => c.toggleBold()],
    ['I', '기울임', ['italic'], (c) => c.toggleItalic()],
  ],
  [
    ['• 목록', '글머리 목록', ['bulletList'], (c) => c.toggleBulletList()],
    ['1. 목록', '번호 목록', ['orderedList'], (c) => c.toggleOrderedList()],
    ['인용', '인용', ['blockquote'], (c) => c.toggleBlockquote()],
    ['코드', '코드 블록', ['codeBlock'], (c) => c.toggleCodeBlock()],
  ],
]
// 커서가 표 안에 있을 때 보이는 도구
const tableTools = [
  ['행 추가', (c) => c.addRowAfter()],
  ['행 삭제', (c) => c.deleteRow()],
  ['열 추가', (c) => c.addColumnAfter()],
  ['열 삭제', (c) => c.deleteColumn()],
  ['머리글 행', (c) => c.toggleHeaderRow()],
  ['표 삭제', (c) => c.deleteTable()],
]
const insertTable = (c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true })
const apply = (command) => command(editor.value.chain().focus()).run()
</script>

<template>
  <div class="editor" :class="{ editable }">
    <!-- mousedown 을 막아 도구를 눌러도 본문의 커서와 키보드가 그대로다. -->
    <div
      v-if="editable && editor"
      class="toolbar"
      role="toolbar"
      aria-label="서식"
      :style="{ '--keyboard': `${keyboard}px` }"
      @mousedown.prevent
    >
      <div v-for="(group, index) in toolGroups" :key="index" class="group">
        <button
          v-for="[label, name, state, command] in group"
          :key="name"
          type="button"
          :title="name"
          :aria-label="name"
          :aria-pressed="editor.isActive(...state)"
          @click="apply(command)"
        >
          {{ label }}
        </button>
      </div>
      <div class="group">
        <ColorPicker
          label="글자색"
          :colors="TEXT_COLORS"
          :current="editor.getAttributes('textStyle').color"
          @pick="(color) => apply((c) => c.setColor(color))"
          @clear="apply((c) => c.unsetColor())"
        />
        <ColorPicker
          label="배경색"
          :colors="BACKGROUND_COLORS"
          :current="editor.getAttributes('textStyle').backgroundColor"
          @pick="(color) => apply((c) => c.setBackgroundColor(color))"
          @clear="apply((c) => c.unsetBackgroundColor())"
        />
      </div>
      <div class="group">
        <button v-if="!editor.isActive('table')" type="button" @click="apply(insertTable)">
          표 넣기
        </button>
        <template v-else>
          <button
            v-for="[label, command] in tableTools"
            :key="label"
            type="button"
            @click="apply(command)"
          >
            {{ label }}
          </button>
        </template>
      </div>
    </div>
    <EditorContent :editor="editor" />
  </div>
</template>

<style scoped lang="scss" src="./PageEditor.scss"></style>
