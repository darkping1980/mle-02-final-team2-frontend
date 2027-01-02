<script setup>
// Tiptap 편집기. 본문은 Tiptap JSON 문자열로 주고받고 HTML 문자열은 쓰지 않는다.
// props: content(처음 내용), editable. emit: change(바뀐 JSON 문자열)
// content 가 바뀌어도 따라가지 않는다. 부모가 key 를 바꿔 다시 만든다.
import { ref } from 'vue'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { isFileOnly } from '@/utils/pageContent'

const props = defineProps({
  content: { type: String, required: true },
  editable: { type: Boolean, default: false },
})
const emit = defineEmits(['change'])

// 파일을 넣으려 했는지. 한 번 막으면 안내를 계속 보인다.
const fileBlocked = ref(false)

// 1단계는 이미지·파일을 받지 않는다. 브라우저가 파일을 넣거나 여는 기본 동작까지 막는다.
function blockFile(event, data) {
  if (!isFileOnly(data)) return false
  event.preventDefault()
  fileBlocked.value = true
  return true
}

// 편집기. 화면에서 사라질 때 useEditor 가 정리한다.
const editor = useEditor({
  content: JSON.parse(props.content),
  editable: props.editable,
  // 읽는 중에는 링크를 새 창으로 열고, 편집 중에는 눌러도 이동하지 않는다.
  extensions: [StarterKit.configure({ link: { openOnClick: !props.editable } })],
  editorProps: {
    handleDOMEvents: {
      paste: (view, event) => blockFile(event, event.clipboardData),
      drop: (view, event) => blockFile(event, event.dataTransfer),
    },
  },
  onUpdate: ({ editor: current }) => emit('change', JSON.stringify(current.getJSON())),
})

// 도구 모음: [표시, 설명, 켜져 있는지 볼 이름과 옵션, 실행할 명령]
const tools = [
  ['H1', '제목 1', ['heading', { level: 1 }], (c) => c.toggleHeading({ level: 1 })],
  ['H2', '제목 2', ['heading', { level: 2 }], (c) => c.toggleHeading({ level: 2 })],
  ['H3', '제목 3', ['heading', { level: 3 }], (c) => c.toggleHeading({ level: 3 })],
  ['B', '굵게', ['bold'], (c) => c.toggleBold()],
  ['I', '기울임', ['italic'], (c) => c.toggleItalic()],
  ['• 목록', '글머리 목록', ['bulletList'], (c) => c.toggleBulletList()],
  ['1. 목록', '번호 목록', ['orderedList'], (c) => c.toggleOrderedList()],
  ['인용', '인용', ['blockquote'], (c) => c.toggleBlockquote()],
  ['코드', '코드 블록', ['codeBlock'], (c) => c.toggleCodeBlock()],
]
const apply = (command) => command(editor.value.chain().focus()).run()
</script>

<template>
  <div class="editor" :class="{ editable }">
    <div v-if="editable && editor" class="toolbar" role="toolbar" aria-label="서식">
      <button
        v-for="[label, name, state, command] in tools"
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
    <p v-if="fileBlocked" role="status" class="notice">이미지와 파일은 아직 넣을 수 없습니다.</p>
    <EditorContent :editor="editor" />
  </div>
</template>

<style scoped lang="scss" src="./PageEditor.scss"></style>
