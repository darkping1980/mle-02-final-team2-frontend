// 회원 관리 화면의 상태와 흐름. 확인 창처럼 DOM 을 다루는 일은 화면에 남긴다.
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { changeMember, getMembers } from '@/api/admin'
import { FILTERS, filterMembers } from '@/auth/memberList'

/**
 * 회원 목록과 승인·거절 처리를 돌려준다.
 * 부르는 API: GET /api/admin/members, POST .../approve·reject
 */
export function useAdminMembers() {
  const router = useRouter()

  // filter: 고른 상태. 필터 버튼을 누르면 바뀐다.
  const filter = ref('PENDING')
  // 건수를 함께 보여 주려고 전체를 한 번 받아 화면에서 나눈다.
  const members = ref([])
  // loading: 목록을 받는 중. busy: 승인·거절을 보내는 중. 두 메시지는 요청 결과에 따라 바뀐다.
  const loading = ref(false)
  const busy = ref(false)
  const errorMessage = ref('')
  const doneMessage = ref('')

  // visible: 지금 필터의 회원. emptyText: 비었을 때 문구. count: 상태별 인원
  // filter 나 members 가 바뀌면 다시 계산된다.
  const visible = computed(() => filterMembers(members.value, filter.value))
  const emptyText = computed(() => FILTERS.find((item) => item.value === filter.value).empty)
  const count = (status) => filterMembers(members.value, status).length

  // 화면을 보는 중에 OTP 확인이 만료되거나 초기화되면 OTP 화면으로 보낸다.
  function showError(error) {
    if (error.code?.startsWith('OTP_')) return router.replace({ name: 'AdminOtp' })
    errorMessage.value = error.message
  }

  // 전체 회원을 다시 읽는다. 실패하면 목록을 비우고 오류를 보인다.
  async function load() {
    loading.value = true
    errorMessage.value = ''
    try {
      members.value = (await getMembers()) ?? []
    } catch (error) {
      members.value = []
      showError(error)
    } finally {
      loading.value = false
    }
  }

  // 승인·거절을 서버에 보내고 목록을 다시 읽는다.
  async function change({ member, action, label }) {
    busy.value = true
    errorMessage.value = ''
    try {
      await changeMember(member.mbrId, action)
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

  return {
    filter,
    members,
    loading,
    busy,
    errorMessage,
    doneMessage,
    visible,
    emptyText,
    count,
    load,
    change,
  }
}
