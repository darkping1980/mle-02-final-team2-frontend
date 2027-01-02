<script setup>
// 위키형 게시판. 왼쪽 페이지 트리, 오른쪽 페이지 읽기·편집.
// 주소: /board/:boardId/:boardPageId. 상태와 서버 요청은 useBoard, useBoardPage 가 맡는다.
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import PageTree from '@/components/board/PageTree.vue'
import PageTrash from '@/components/board/PageTrash.vue'
import PageMove from '@/components/board/PageMove.vue'
import PageEditor from '@/components/board/PageEditor.vue'
import PageHistory from '@/components/board/PageHistory.vue'
import PageComments from '@/components/board/PageComments.vue'
import PageAttachments from '@/components/board/PageAttachments.vue'
import { usePageAttachments } from '@/composables/usePageAttachments'
import { useBoard } from '@/composables/useBoard'
import { useBoardPage } from '@/composables/useBoardPage'
import { usePageDrag } from '@/composables/usePageDrag'
import { useAuth } from '@/composables/useAuth'
import { isAdmin } from '@/auth/member'
import { ancestorsOf } from '@/utils/pageTree'

const { boards, boardId, pages, tree, deletedPages, treeError, ...boardActions } = useBoard()
const { loadPages, restore, trashError, move, moving, moveError, purge } = boardActions
const drag = usePageDrag(pages, move)
const { currentUser } = useAuth()
const { page, draft, revision, dirty, busy, conflict, errorMessage, pageId, ...actions } =
  useBoardPage(loadPages)
const { load, startEdit, change, save, add, remove, cancel } = actions

const { attachments, uploading, attachError, ...attach } = usePageAttachments(boardId, pageId)
const { upload, remove: removeAttach, download } = attach

// 이력을 펼쳤는지. 다른 페이지로 가면 닫는다.
const showHistory = ref(false)
watch(pageId, () => (showHistory.value = false))

// 이동 메뉴를 펼쳤는지. 옮긴 뒤에도 열어 두어 여러 번 누를 수 있고, 다른 페이지로 가면 닫는다.
const showMove = ref(false)
watch(pageId, () => (showMove.value = false))

// 좁은 화면에서 페이지 목록을 펼쳤는지. 넓은 화면에서는 항상 보인다. 페이지를 고르면 접는다.
const showList = ref(false)
watch(pageId, () => (showList.value = false))

const board = computed(() => boards.value.find((item) => item.boardId === boardId.value))
// 이 게시판에서 할 수 있는 일. 서버가 권한으로 알려 주며, 버튼을 숨기는 데만 쓴다(차단은 서버).
const canCreate = computed(() => Boolean(board.value?.canCreate))
const canUpdate = computed(() => Boolean(board.value?.canUpdate))
const canDelete = computed(() => Boolean(board.value?.canDelete))
const ancestors = computed(() => ancestorsOf(pages.value, pageId.value))
const formatDate = (value) => new Date(value).toLocaleString('ko-KR')

// 휴지통을 열 때 다른 사람이 지운 것까지 다시 받는다.
function openTrash() {
  trashError.value = ''
  loadPages()
}

function useVersion(version) {
  showHistory.value = false
  startEdit(version)
}

function confirmRemove() {
  if (window.confirm(`'${page.value.title}' 페이지를 삭제할까요?`)) remove()
}

// 저장하지 않은 내용이 있으면 이동하거나 창을 닫기 전에 묻는다.
const canLeave = () => !dirty.value || window.confirm('저장하지 않은 내용이 있습니다. 나갈까요?')
// 새 페이지는 만든 뒤 옮겨 가므로, 나갈지 먼저 묻고 만든다.
function addPage(parentId) {
  if (!canLeave()) return
  if (draft.value) cancel()
  add(parentId)
}

onBeforeRouteUpdate(canLeave)
onBeforeRouteLeave(canLeave)
const warnUnload = (event) => {
  if (dirty.value) event.preventDefault()
}
onMounted(() => window.addEventListener('beforeunload', warnUnload))
onUnmounted(() => window.removeEventListener('beforeunload', warnUnload))
</script>

<template>
  <div class="board">
    <!-- 게시판 이름, 페이지 트리, 삭제한 페이지 -->
    <aside>
      <div class="side-head">
        <h2>{{ board?.boardNm || '게시판' }}</h2>
        <button
          type="button"
          class="btn list-toggle"
          aria-controls="page-list"
          :aria-expanded="showList"
          @click="showList = !showList"
        >
          페이지 목록 {{ showList ? '▴' : '▾' }}
        </button>
      </div>
      <div id="page-list" class="side-body" :class="{ open: showList }">
        <button
          v-if="canCreate"
          type="button"
          class="btn new-page"
          :disabled="busy"
          @click="addPage()"
        >
          + 새 페이지
        </button>
        <p v-if="treeError" role="alert" class="error">{{ treeError }}</p>
        <p v-if="moveError" role="alert" class="error">{{ moveError }}</p>
        <PageTree :nodes="tree" :board-id="boardId" :drag="canUpdate ? drag : null" />
        <div v-if="drag.dragId" class="drop-root" @dragover.prevent @drop="drag.dropToRoot($event)">
          여기에 놓으면 최상위 맨 뒤로
        </div>
        <PageTrash
          v-if="canDelete"
          :pages="deletedPages"
          :error="trashError"
          :restore="restore"
          :can-purge="isAdmin(currentUser)"
          :purge="purge"
          @open="openTrash"
        />
      </div>
    </aside>

    <article>
      <div v-if="errorMessage" role="alert" class="error">
        <span>{{ errorMessage }}</span>
        <!-- 충돌이면 편집 내용을 버리고 최신 내용을 받는다. -->
        <button v-if="conflict" type="button" class="btn" @click="load">
          내 편집을 버리고 최신 내용 불러오기
        </button>
      </div>

      <p v-if="!page && !errorMessage" class="empty">
        <template v-if="pageId">불러오는 중…</template>
        <template v-else-if="canCreate">왼쪽에서 페이지를 고르거나 새 페이지를 만드세요.</template>
        <template v-else>왼쪽에서 페이지를 고르세요.</template>
      </p>

      <template v-if="page">
        <nav v-if="ancestors.length" class="path" aria-label="상위 페이지">
          <router-link
            v-for="item in ancestors"
            :key="item.boardPageId"
            :to="{ name: 'Board', params: { boardId, boardPageId: item.boardPageId } }"
          >
            {{ item.title }} /
          </router-link>
        </nav>

        <!-- 편집 중이면 제목 입력과 저장, 아니면 제목과 작업 버튼 -->
        <template v-if="draft">
          <label class="sr-only" for="page-title">제목</label>
          <input
            id="page-title"
            class="title"
            maxlength="255"
            :value="draft.title"
            @input="change({ title: $event.target.value })"
          />
          <div class="actions">
            <button
              type="button"
              class="btn btn-primary"
              :disabled="busy || uploading > 0 || !draft.title.trim()"
              @click="save"
            >
              저장
            </button>
            <button type="button" class="btn" :disabled="busy" @click="cancel">취소</button>
          </div>
          <PageEditor
            :key="revision"
            editable
            :content="draft.contentTxt"
            :upload="canCreate ? upload : null"
            @change="change({ contentTxt: $event })"
          />
        </template>
        <template v-else>
          <h1>{{ page.title }}</h1>
          <p class="meta">
            {{ page.updateUserNm || '회원' }} · {{ formatDate(page.updateDate) }} · 조회
            {{ page.viewCnt }}
          </p>
          <div class="actions">
            <button v-if="canUpdate" type="button" class="btn btn-primary" @click="startEdit()">
              편집
            </button>
            <button
              v-if="canCreate"
              type="button"
              class="btn"
              :disabled="busy"
              @click="addPage(page.boardPageId)"
            >
              하위 페이지
            </button>
            <button type="button" class="btn" @click="showHistory = !showHistory">이력</button>
            <button
              v-if="canUpdate"
              type="button"
              class="btn"
              :aria-expanded="showMove"
              @click="showMove = !showMove"
            >
              이동
            </button>
            <button
              v-if="page.canDelete"
              type="button"
              class="btn btn-danger"
              :disabled="busy"
              @click="confirmRemove"
            >
              삭제
            </button>
          </div>
          <template v-if="showMove && canUpdate">
            <p v-if="moveError" role="alert" class="error">{{ moveError }}</p>
            <PageMove
              :pages="pages"
              :page-id="page.boardPageId"
              :busy="moving"
              @move="move(page.boardPageId, $event)"
            />
          </template>
          <PageEditor :key="revision" :content="page.contentTxt" />
          <PageHistory
            v-if="showHistory"
            :key="`h${revision}`"
            :board-id="boardId"
            :page-id="page.boardPageId"
            :can-edit="canUpdate"
            @use="useVersion"
          />
        </template>

        <PageAttachments
          v-if="canCreate || attachments.length"
          :can-upload="canCreate"
          :attachments="attachments"
          :uploading="uploading"
          :error="attachError"
          @upload="upload"
          @remove="removeAttach"
          @download="download"
        />
        <PageComments
          v-if="!draft"
          :key="page.boardPageId"
          :board-id="boardId"
          :page-id="page.boardPageId"
        />
      </template>
    </article>
  </div>
</template>

<style scoped lang="scss" src="./BoardView.scss"></style>
