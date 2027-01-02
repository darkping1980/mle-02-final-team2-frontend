// 머리글의 메뉴 상태. 로그인한 회원이 바뀌면 메뉴를 다시 받는다.
import { computed, ref, watch } from 'vue'
import { getMenus } from '@/api/menu'
import { useAuth } from '@/composables/useAuth'
import { createMenuLoader } from '@/utils/menu'

/** menus: 지금 회원에게 보여 줄 메뉴. 비로그인·승인 전·요청 실패면 빈 배열 */
export function useMenus() {
  const { currentUser } = useAuth()

  // 화면에 보이는 메뉴. load() 가 통째로 바꾼다.
  const menus = ref([])
  const load = createMenuLoader(getMenus, (list) => {
    menus.value = list
  })

  // 메뉴가 달라질 수 있는 값만 이어 붙인다. 이름만 바뀌면 다시 받지 않는다.
  const memberKey = computed(() => {
    const member = currentUser.value
    return member ? `${member.mbrId}|${member.aprvStatusCd}|${member.roleCd}` : ''
  })

  // 처음 한 번, 그리고 로그인·로그아웃·권한 변경 때 실행된다.
  watch(memberKey, () => load(currentUser.value), { immediate: true })

  return { menus }
}
