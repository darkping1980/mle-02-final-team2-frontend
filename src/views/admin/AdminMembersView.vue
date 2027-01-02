<script setup>
// 관리자의 회원 목록과 승인·거절 화면. 상태와 서버 요청은 useAdminMembers 가 맡는다.
import { nextTick, onMounted, ref } from 'vue'
import { actionsFor, FILTERS, statusLabel } from '@/auth/memberList'
import { useAdminMembers } from '@/composables/useAdminMembers'
import { useAuth } from '@/composables/useAuth'

// currentUser: 로그인한 관리자
const { currentUser } = useAuth()
// filter: 고른 상태 필터. members: 전체 회원. visible: 필터에 맞는 회원(둘 중 하나가 바뀌면 다시 계산)
// loading: 목록을 받는 중. busy: 승인·거절을 보내는 중. errorMessage / doneMessage: 알림 문구
const { filter, members, loading, busy, errorMessage, doneMessage, ...list } = useAdminMembers()
const { visible, emptyText, count, load, change } = list
// pending: 확인 창에 띄운 회원과 처리(승인·거절). 버튼을 누를 때 바뀐다.
// dialog: 확인 창 요소
const pending = ref(null)
const dialog = ref(null)

// 날짜를 한국식 글로 바꾼다. 없으면 '-'
const formatDate = (value) => (value ? new Date(value).toLocaleString('ko-KR') : '-')
// 목록의 회원이 나인지
const isMe = (member) => member.mbrId === currentUser.value?.mbrId

// 표의 승인·거절 버튼을 누르면 확인 창을 연다.
async function ask(member, item) {
  pending.value = { member, ...item }
  doneMessage.value = ''
  await nextTick()
  dialog.value.showModal()
}

// 확인 창에서 승인·거절을 누르면 창을 닫고 서버에 보낸다.
async function confirm() {
  const chosen = pending.value
  dialog.value.close()
  await change(chosen)
}

// 화면이 처음 그려진 뒤 목록을 받는다.
onMounted(load)
</script>

<template>
  <section class="members">
    <div class="head">
      <h1>회원 관리</h1>
      <button type="button" class="btn" :disabled="loading || busy" @click="load">새로 고침</button>
    </div>

    <!-- 상태 필터 버튼. 누르면 아래 표가 바뀐다. -->
    <div class="filters" role="group" aria-label="상태 필터">
      <button
        v-for="item in FILTERS"
        :key="item.value"
        type="button"
        class="btn"
        :class="{ active: filter === item.value }"
        :aria-pressed="filter === item.value"
        @click="filter = item.value"
      >
        {{ item.label }} <span class="count">{{ loading ? '' : count(item.value) }}</span>
      </button>
    </div>

    <!-- 처리 결과와 오류 알림 -->
    <p v-if="doneMessage" role="status" class="done">{{ doneMessage }}</p>
    <div v-if="errorMessage" role="alert" class="error">
      <span>{{ errorMessage }}</span>
      <button type="button" class="btn" @click="load">다시 시도</button>
    </div>

    <!-- 처음 불러오는 중이면 자리 표시, 해당 회원이 없으면 안내, 있으면 표 -->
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
              class="btn act"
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

    <!-- 승인·거절 전에 한 번 더 묻는 창 -->
    <dialog ref="dialog" aria-labelledby="confirm-title">
      <template v-if="pending">
        <h2 id="confirm-title">회원을 {{ pending.label }}할까요?</h2>
        <p>{{ pending.member.mbrNm || '-' }} · {{ pending.member.eml }}</p>
        <p>{{ statusLabel(pending.member.aprvStatusCd) }} → {{ statusLabel(pending.to) }}</p>
        <p v-if="pending.action === 'reject' && pending.member.aprvStatusCd === 'APPROVED'">
          거절하면 바로 서비스를 이용할 수 없게 됩니다.
        </p>
        <div class="dialog-actions">
          <button type="button" class="btn" @click="dialog.close()">취소</button>
          <button type="button" class="btn act" :class="pending.action" @click="confirm">
            {{ pending.label }}
          </button>
        </div>
      </template>
    </dialog>
  </section>
</template>

<style scoped lang="scss" src="./AdminMembersView.scss"></style>
