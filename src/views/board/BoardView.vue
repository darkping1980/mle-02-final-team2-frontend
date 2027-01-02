<script setup>
// 위키형 게시판. 왼쪽 페이지 트리, 오른쪽 페이지 읽기·편집.
// 주소: /board/:boardId/:boardPageId. 상태와 서버 요청은 useBoard, useBoardPage 가 맡는다.
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import PageTree from '@/components/board/PageTree.vue'
import PageTrash from '@/components/board/PageTrash.vue'
import PageMove from '@/components/board/PageMove.vue'
import BoardDrawer from '@/components/board/BoardDrawer.vue'
import BoardTopBar from '@/components/board/BoardTopBar.vue'
import ActionSheet from '@/components/board/ActionSheet.vue'
import DrawerAppMenu from '@/components/board/DrawerAppMenu.vue'
import MoveToast from '@/components/board/MoveToast.vue'
import SkeletonLines from '@/components/board/SkeletonLines.vue'
import PageEditor from '@/components/board/PageEditor.vue'
import PageHistory from '@/components/board/PageHistory.vue'
import PageComments from '@/components/board/PageComments.vue'
import PageAttachments from '@/components/board/PageAttachments.vue'
import { usePageAttachments } from '@/composables/usePageAttachments'
import { useBoard } from '@/composables/useBoard'
import { useBoardPage } from '@/composables/useBoardPage'
import { usePageDrag } from '@/composables/usePageDrag'
import { useCollapsed } from '@/composables/useCollapsed'
import { useMoveUndo } from '@/composables/useMoveUndo'
import { useNarrow } from '@/composables/useNarrow'
import { useAuth } from '@/composables/useAuth'
import { isAdmin } from '@/auth/member'
import { ancestorsOf, crumbs } from '@/utils/pageTree'

const { boards, boardId, pages, tree, deletedPages, treeError, ...boardActions } = useBoard()
const { loadPages, restore, trashError, move, moving, moveError, purge } = boardActions
const { movingId, treeLoading, trashLoading, reloadTrash } = boardActions
const { toast, moveWithUndo, undo } = useMoveUndo(pages, move)
const drag = usePageDrag(pages, moveWithUndo)
const narrow = useNarrow()
const { currentUser } = useAuth()
const { page, draft, revision, dirty, busy, conflict, errorMessage, pageId, ...actions } =
  useBoardPage(loadPages)
const { action, loading } = actions
const { collapsed, toggle } = useCollapsed(pages, pageId)
const { load, startEdit, change, save, add, remove, cancel } = actions

const { attachments, uploading, attachError, ...attach } = usePageAttachments(boardId, pageId)
const { uploads, removing, upload, remove: removeAttach, download } = attach

// 이력을 펼쳤는지. 다른 페이지로 가면 닫는다.
const showHistory = ref(false)
watch(pageId, () => (showHistory.value = false))

// 이동 메뉴를 펼쳤는지. 옮긴 뒤에도 열어 두어 여러 번 누를 수 있고, 다른 페이지로 가면 닫는다.
const showMove = ref(false)
watch(pageId, () => (showMove.value = false))

// 좁은 화면의 페이지 목록 창과 작업 시트. 넓은 화면에서는 목록이 항상 보인다.
const drawer = ref(null)
const sheet = ref(null)
watch(pageId, () => drawer.value?.close?.())
// 지금 보는 페이지를 다시 눌러도 닫히게, 목록의 링크를 누르면 닫는다.
function closeOnLink(event) {
  if (narrow.value && event.target.closest('a')) drawer.value?.close()
}

const board = computed(() => boards.value.find((item) => item.boardId === boardId.value))
// 이 게시판에서 할 수 있는 일. 서버가 권한으로 알려 주며, 버튼을 숨기는 데만 쓴다(차단은 서버).
const canCreate = computed(() => Boolean(board.value?.canCreate))
const canUpdate = computed(() => Boolean(board.value?.canUpdate))
const canDelete = computed(() => Boolean(board.value?.canDelete))
const ancestors = computed(() => ancestorsOf(pages.value, pageId.value))
const formatDate = (value) => new Date(value).toLocaleString('ko-KR')

// 좁은 화면의 ··· 메뉴. 할 수 있는 것만 담는다.
const pageActions = computed(() => {
  if (!page.value) return []
  return [
    canUpdate.value && { label: '편집', run: () => startEdit() },
    canCreate.value && { label: '하위 페이지', run: () => addPage(page.value.boardPageId) },
    { label: '이력', run: () => (showHistory.value = !showHistory.value) },
    canUpdate.value && { label: '이동', run: () => (showMove.value = !showMove.value) },
    page.value.canDelete && { label: '삭제', run: confirmRemove, danger: true },
  ].filter(Boolean)
})
const where = computed(() => crumbs(board.value?.boardNm, ancestors.value, page.value?.title))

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
    <!-- 좁은 화면: 위쪽 바. 편집 중에는 ··· 대신 저장·취소를 둔다. -->
    <BoardTopBar v-if="narrow" class="top" :items="where" @list="drawer.open()">
      <template v-if="draft">
        <button type="button" class="btn" :disabled="busy" @click="cancel">취소</button>
        <button
          type="button"
          class="btn btn-primary"
          :class="{ 'is-busy': action === 'save' }"
          :disabled="busy || uploading > 0 || !draft.title.trim()"
          @click="save"
        >
          저장
        </button>
      </template>
      <button
        v-else-if="page"
        type="button"
        class="btn more"
        :class="{ 'is-busy': busy }"
        :disabled="busy"
        aria-label="페이지 작업"
        @click="sheet.open()"
      >
        ···
      </button>
    </BoardTopBar>

    <!-- 게시판 이름, 페이지 트리, 휴지통. 좁은 화면에서는 왼쪽에서 나오는 창 -->
    <component :is="narrow ? BoardDrawer : 'aside'" ref="drawer" @click="closeOnLink">
      <nav v-if="narrow" class="board-switch" aria-label="게시판">
        <router-link
          v-for="item in boards"
          :key="item.boardId"
          :to="{ name: 'Board', params: { boardId: item.boardId } }"
          :class="{ current: item.boardId === boardId }"
          @click.stop
        >
          {{ item.boardNm }}
        </router-link>
      </nav>
      <h2 v-else>{{ board?.boardNm || '게시판' }}</h2>
      <button
        v-if="canCreate"
        type="button"
        class="btn new-page"
        :class="{ 'is-busy': action === 'add:' }"
        :disabled="busy"
        @click="addPage()"
      >
        + 새 페이지
      </button>
      <p v-if="treeError" role="alert" class="error">{{ treeError }}</p>
      <p v-if="moveError" role="alert" class="error">{{ moveError }}</p>
      <SkeletonLines v-if="treeLoading && !pages.length" :lines="5" />
      <PageTree
        v-else
        :nodes="tree"
        :board-id="boardId"
        :drag="canUpdate && !narrow ? drag : null"
        :collapsed="collapsed"
        :moving-id="movingId"
        @toggle="toggle"
      />
      <div v-if="drag.dragId" class="drop-root" @dragover.prevent @drop="drag.dropToRoot($event)">
        여기에 놓으면 최상위 맨 뒤로
      </div>
      <PageTrash
        v-if="canDelete"
        :pages="deletedPages"
        :error="trashError"
        :loading="trashLoading"
        :restore="restore"
        :can-purge="isAdmin(currentUser)"
        :purge="purge"
        @open="reloadTrash"
      />
      <DrawerAppMenu v-if="narrow" />
    </component>

    <article>
      <div v-if="errorMessage" role="alert" class="error">
        <span>{{ errorMessage }}</span>
        <!-- 충돌이면 편집 내용을 버리고 최신 내용을 받는다. -->
        <button v-if="conflict" type="button" class="btn" @click="load">
          내 편집을 버리고 최신 내용 불러오기
        </button>
      </div>

      <SkeletonLines v-if="loading" :lines="8" label="페이지를 불러오는 중" />
      <p v-else-if="!page && !errorMessage" class="empty">
        <template v-if="narrow">☰ 를 눌러 페이지를 고르세요.</template>
        <template v-else-if="canCreate">왼쪽에서 페이지를 고르거나 새 페이지를 만드세요.</template>
        <template v-else>왼쪽에서 페이지를 고르세요.</template>
      </p>

      <template v-if="page">
        <nav v-if="ancestors.length && !narrow" class="path" aria-label="상위 페이지">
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
          <div v-if="!narrow" class="actions">
            <button
              type="button"
              class="btn btn-primary"
              :class="{ 'is-busy': action === 'save' }"
              :disabled="busy || uploading > 0 || !draft.title.trim()"
              @click="save"
            >
              저장
            </button>
            <button type="button" class="btn" :disabled="busy" @click="cancel">취소</button>
          </div>
          <p v-if="uploads.length" role="status" class="meta">
            파일 올리는 중… {{ uploads[0].percent }}%
          </p>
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
          <div v-if="!narrow" class="actions">
            <button v-if="canUpdate" type="button" class="btn btn-primary" @click="startEdit()">
              편집
            </button>
            <button
              v-if="canCreate"
              type="button"
              class="btn"
              :class="{ 'is-busy': action === `add:${page.boardPageId}` }"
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
              :class="{ 'is-busy': action === 'remove' }"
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
              @move="moveWithUndo(page.boardPageId, $event)"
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
          :uploads="uploads"
          :removing="removing"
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

    <ActionSheet v-if="narrow" ref="sheet" :actions="pageActions" />
    <MoveToast v-if="toast" :title="toast.title" @undo="undo" />
  </div>
</template>

<style scoped lang="scss" src="./BoardView.scss"></style>
