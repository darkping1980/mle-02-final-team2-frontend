<script setup>
// 관리자의 회원 목록과 승인·거절 화면. GET /api/admin/members, POST .../approve·reject 를 부른다.
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { actionsFor, FILTERS, filterMembers, statusLabel } from '@/auth/memberList'
import requestClient from '@/composables/requestClient'
import { useAuth } from '@/composables/useAuth'

const { currentUser } = useAuth()
const router = useRouter()

// 화면을 보는 중에 OTP 확인이 만료되거나 초기화되면 OTP 화면으로 보낸다.
function showError(error) {
  if (error.code?.startsWith('OTP_')) return router.replace({ name: 'AdminOtp' })
  errorMessage.value = error.message
}

const filter = ref('PENDING')
// 건수를 함께 보여 주려고 전체를 한 번 받아 화면에서 나눈다.
const members = ref([])
const loading = ref(false)
const busy = ref(false)
const errorMessage = ref('')
const doneMessage = ref('')
const pending = ref(null)
const dialog = ref(null)

const visible = computed(() => filterMembers(members.value, filter.value))
const emptyText = computed(() => FILTERS.find((item) => item.value === filter.value).empty)
const count = (status) => filterMembers(members.value, status).length

const formatDate = (value) => (value ? new Date(value).toLocaleString('ko-KR') : '-')
const isMe = (member) => member.mbrId === currentUser.value?.mbrId

// 전체 회원을 다시 읽는다. 실패하면 목록을 비우고 오류를 보인다.
async function load() {
  loading.value = true
  errorMessage.value = ''
  try {
    members.value = (await requestClient.get('/api/admin/members')) ?? []
  } catch (error) {
    members.value = []
    showError(error)
  } finally {
    loading.value = false
  }
}

// 처리는 확인 창을 거친다.
async function ask(member, item) {
  pending.value = { member, ...item }
  doneMessage.value = ''
  await nextTick()
  dialog.value.showModal()
}

// 확인 창에서 누른 처리를 서버에 보내고 목록을 다시 읽는다.
async function confirm() {
  const { member, action, label } = pending.value
  dialog.value.close()
  busy.value = true
  errorMessage.value = ''
  try {
    await requestClient.post(`/api/admin/members/${encodeURIComponent(member.mbrId)}/${action}`)
    await load()
    if (!errorMessage.value) {
      doneMessage.value = `${member.mbrNm || member.eml} 님을 ${label}했습니다.`
    }
  } catch (error) {
    showError(error)
  } finally {
    busy.value = false
  }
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
  border: 1px solid #cbd5e1;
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
  outline: 2px solid #4338ca;
  outline-offset: 2px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0;
}

.filters .active {
  border-color: #4338ca;
  background: #e0e7ff;
  color: #3730a3;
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
  gap: 12px;
  margin-bottom: 12px;
  padding: 12px 16px;
  border: 1px solid #fecaca;
  border-radius: 8px;
  background: #fef2f2;
  color: #b91c1c;
}

.empty {
  padding: 40px 0;
  color: #64748b;
  text-align: center;
}

.skeleton span {
  display: block;
  height: 40px;
  margin-bottom: 8px;
  border-radius: 6px;
  background: #e2e8f0;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 10px 8px;
  border-bottom: 1px solid #e0e7ff;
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
  color: #92400e;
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
  background: #e0e7ff;
  color: #3730a3;
}

.act + .act {
  margin-left: 6px;
}

.act.approve {
  border-color: #166534;
  color: #166534;
}

.act.reject {
  border-color: #b91c1c;
  color: #b91c1c;
}

.none {
  color: #94a3b8;
}

/* 확인 창 */
dialog {
  max-width: 360px;
  padding: 20px 24px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
}

dialog::backdrop {
  background: rgb(15 23 42 / 40%);
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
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
    border: 1px solid #e0e7ff;
    border-radius: 10px;
  }

  td {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 6px 0;
    border: 0;
  }

  td::before {
    content: attr(data-label);
    color: #64748b;
  }
}
</style>
