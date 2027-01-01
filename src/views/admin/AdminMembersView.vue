<script setup>
// 관리자의 회원 목록과 승인·거절 화면. 상태와 서버 요청은 useAdminMembers 가 맡는다.
import { nextTick, onMounted, ref } from 'vue'
import { actionsFor, FILTERS, statusLabel } from '@/auth/memberList'
import { useAdminMembers } from '@/composables/useAdminMembers'
import { useAuth } from '@/composables/useAuth'

const { currentUser } = useAuth()
const { filter, members, loading, busy, errorMessage, doneMessage, ...list } = useAdminMembers()
const { visible, emptyText, count, load, change } = list
// 확인 창에서 처리하려는 회원과 처리
const pending = ref(null)
const dialog = ref(null)

const formatDate = (value) => (value ? new Date(value).toLocaleString('ko-KR') : '-')
const isMe = (member) => member.mbrId === currentUser.value?.mbrId

// 처리는 확인 창을 거친다.
async function ask(member, item) {
  pending.value = { member, ...item }
  doneMessage.value = ''
  await nextTick()
  dialog.value.showModal()
}

// 확인 창을 닫고 처리한다.
async function confirm() {
  const chosen = pending.value
  dialog.value.close()
  await change(chosen)
}

onMounted(load)
</script>

<template>
  <section class="members">
    <div class="head">
      <h1>회원 관리</h1>
      <button type="button" :disabled="loading || busy" @click="load">새로 고침</button>
    </div>

    <div class="filters" role="group" aria-label="상태 필터">
      <button
        v-for="item in FILTERS"
        :key="item.value"
        type="button"
        :class="{ active: filter === item.value }"
        :aria-pressed="filter === item.value"
        @click="filter = item.value"
      >
        {{ item.label }} <span class="count">{{ loading ? '' : count(item.value) }}</span>
      </button>
    </div>

    <p v-if="doneMessage" role="status" class="done">{{ doneMessage }}</p>
    <div v-if="errorMessage" role="alert" class="error">
      <span>{{ errorMessage }}</span>
      <button type="button" @click="load">다시 시도</button>
    </div>

    <div v-if="loading && !members.length" class="skeleton" aria-label="불러오는 중">
      <span v-for="n in 3" :key="n"></span>
    </div>
    <p v-else-if="!visible.length && !errorMessage" class="empty">{{ emptyText }}</p>
    <table v-else-if="visible.length">
      <thead>
        <tr>
          <th>이름</th>
          <th>이메일</th>
          <th>가입일</th>
          <th>최근 로그인</th>
          <th>상태</th>
          <th>처리</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="member in visible" :key="member.mbrId" :class="{ me: isMe(member) }">
          <td data-label="이름">{{ member.mbrNm || '-' }}{{ isMe(member) ? ' (나)' : '' }}</td>
          <td data-label="이메일">{{ member.eml }}</td>
          <td data-label="가입일">{{ formatDate(member.createDate) }}</td>
          <td data-label="최근 로그인">{{ formatDate(member.lastLgnAt) }}</td>
          <td data-label="상태">
            <span v-if="member.roleCd === 'ADMIN'" class="badge admin">관리자</span>
            <span v-else class="badge" :class="member.aprvStatusCd.toLowerCase()">
              {{ statusLabel(member.aprvStatusCd) }}
            </span>
          </td>
          <td data-label="처리">
            <span v-if="!actionsFor(member).length" class="none">—</span>
            <button
              v-for="item in actionsFor(member)"
              :key="item.action"
              type="button"
              class="act"
              :class="item.action"
              :disabled="busy || loading"
              @click="ask(member, item)"
            >
              {{ item.label }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <dialog ref="dialog" aria-labelledby="confirm-title">
      <template v-if="pending">
        <h2 id="confirm-title">회원을 {{ pending.label }}할까요?</h2>
        <p>{{ pending.member.mbrNm || '-' }} · {{ pending.member.eml }}</p>
        <p>{{ statusLabel(pending.member.aprvStatusCd) }} → {{ statusLabel(pending.to) }}</p>
        <p v-if="pending.action === 'reject' && pending.member.aprvStatusCd === 'APPROVED'">
          거절하면 바로 서비스를 이용할 수 없게 됩니다.
        </p>
        <div class="dialog-actions">
          <button type="button" @click="dialog.close()">취소</button>
          <button type="button" class="act" :class="pending.action" @click="confirm">
            {{ pending.label }}
          </button>
        </div>
      </template>
    </dialog>
  </section>
</template>

<style scoped>
.members {
  text-align: left;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

button {
  padding: 6px 12px;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: #fff;
  font: inherit;
  cursor: pointer;
}

button:disabled {
  cursor: default;
  opacity: 0.5;
}

button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 16px 0;
}

.filters .active {
  border-color: var(--color-primary);
  background: var(--color-primary-soft);
  color: var(--color-primary-dark);
}

.count {
  font-variant-numeric: tabular-nums;
}

/* 처리 결과, 오류, 빈 목록 */
.done {
  color: #166534;
}

.error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: 12px;
  padding: 12px 16px;
  border: 1px solid #fecaca;
  border-radius: var(--radius-2);
  background: #fef2f2;
  color: var(--color-error);
}

.empty {
  padding: 40px 0;
  color: var(--color-text-muted);
  text-align: center;
}

.skeleton span {
  display: block;
  height: 40px;
  margin-bottom: 8px;
  border-radius: 6px;
  background: var(--color-line);
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 10px 8px;
  border-bottom: 1px solid var(--color-primary-soft);
  text-align: left;
  overflow-wrap: anywhere;
}

tr.me {
  background: #f5f3ff;
}

/* 상태 배지 */
.badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.85rem;
  white-space: nowrap;
}

.pending {
  background: #fef3c7;
  color: var(--color-warning);
}

.approved {
  background: #dcfce7;
  color: #166534;
}

.rejected {
  background: #fee2e2;
  color: #991b1b;
}

.admin {
  background: var(--color-primary-soft);
  color: var(--color-primary-dark);
}

.act + .act {
  margin-left: 6px;
}

.act.approve {
  border-color: #166534;
  color: #166534;
}

.act.reject {
  border-color: var(--color-error);
  color: var(--color-error);
}

.none {
  color: #94a3b8;
}

/* 확인 창 */
dialog {
  max-width: 360px;
  padding: 20px 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-3);
}

dialog::backdrop {
  background: rgb(15 23 42 / 40%);
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
}

/* 좁은 화면: 표를 카드로 보여 준다 */
@media (max-width: 640px) {
  thead {
    display: none;
  }

  tr {
    display: block;
    margin-bottom: 12px;
    padding: 8px 12px;
    border: 1px solid var(--color-primary-soft);
    border-radius: 10px;
  }

  td {
    display: flex;
    justify-content: space-between;
    gap: var(--space-3);
    padding: 6px 0;
    border: 0;
  }

  td::before {
    content: attr(data-label);
    color: var(--color-text-muted);
  }
}
</style>
