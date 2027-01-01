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

<style scoped lang="scss" src="./AdminMembersView.scss"></style>
