<script setup>
import { onMounted, ref } from 'vue'
import requestClient from '@/composables/requestClient'

const FILTERS = [
  { value: '', label: '전체' },
  { value: 'PENDING', label: '대기' },
  { value: 'APPROVED', label: '승인' },
  { value: 'REJECTED', label: '거절' },
]
const STATUS_LABELS = { PENDING: '대기', APPROVED: '승인', REJECTED: '거절' }

const filter = ref('PENDING')
const members = ref([])
const loading = ref(false)
const busyId = ref('')
const errorMessage = ref('')
let latest = 0

const formatDate = (value) => (value ? new Date(value).toLocaleString('ko-KR') : '-')

async function load() {
  // 필터를 빠르게 바꿔도 마지막 요청 결과만 보여 준다.
  const request = ++latest
  loading.value = true
  errorMessage.value = ''
  try {
    const data = await requestClient.get('/api/admin/members', {
      params: { status: filter.value },
    })
    if (request === latest) members.value = data ?? []
  } catch (error) {
    if (request === latest) {
      members.value = []
      errorMessage.value = error.message
    }
  } finally {
    if (request === latest) loading.value = false
  }
}

function select(value) {
  filter.value = value
  load()
}

async function decide(member, action) {
  busyId.value = member.mbrId
  errorMessage.value = ''
  try {
    await requestClient.post(`/api/admin/members/${encodeURIComponent(member.mbrId)}/${action}`)
    await load()
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    busyId.value = ''
  }
}

onMounted(load)
</script>

<template>
  <section>
    <h1>회원 관리</h1>
    <div class="filters">
      <button
        v-for="item in FILTERS"
        :key="item.value"
        type="button"
        :class="{ active: filter === item.value }"
        :aria-pressed="filter === item.value"
        @click="select(item.value)"
      >
        {{ item.label }}
      </button>
    </div>

    <p v-if="errorMessage" role="alert" class="error">{{ errorMessage }}</p>
    <p v-if="loading">불러오는 중입니다.</p>
    <p v-else-if="!members.length">해당하는 회원이 없습니다.</p>
    <div v-else class="table-wrap">
      <table>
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
          <tr v-for="member in members" :key="member.mbrId">
            <td>{{ member.mbrNm || '-' }}</td>
            <td>{{ member.eml }}</td>
            <td>{{ formatDate(member.createDate) }}</td>
            <td>{{ formatDate(member.lastLgnAt) }}</td>
            <td>{{ STATUS_LABELS[member.aprvStatusCd] ?? member.aprvStatusCd }}</td>
            <td>
              <span v-if="member.roleCd === 'ADMIN'">관리자</span>
              <template v-else>
                <button
                  type="button"
                  :disabled="!!busyId || member.aprvStatusCd === 'APPROVED'"
                  @click="decide(member, 'approve')"
                >
                  승인
                </button>
                <button
                  type="button"
                  :disabled="!!busyId || member.aprvStatusCd === 'REJECTED'"
                  @click="decide(member, 'reject')"
                >
                  거절
                </button>
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.filters {
  display: flex;
  gap: 8px;
  margin: 16px 0;
}

button {
  padding: 6px 12px;
  border: 1px solid #dadce0;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
}

button:disabled {
  cursor: default;
  opacity: 0.5;
}

.filters .active {
  border-color: #4f46e5;
  color: #4f46e5;
}

.error {
  color: #b91c1c;
}

.table-wrap {
  overflow-x: auto;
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
  white-space: nowrap;
}

td button + button {
  margin-left: 6px;
}
</style>
