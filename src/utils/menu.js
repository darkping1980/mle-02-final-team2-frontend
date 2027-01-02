// 머리글 메뉴를 고르고 불러오는 규칙. 화면 없이 시험할 수 있게 useMenus 에서 나눴다.
import { isApproved } from '../auth/member.js'

/** 링크로 그릴 수 있는 메뉴만 남긴다. 묶음 메뉴(경로 없음)와 바깥 주소는 뺀다. 순서는 서버가 정한 그대로다. */
export function linkableMenus(menus) {
  if (!Array.isArray(menus)) return []
  // '//' 로 시작하면 다른 사이트 주소가 될 수 있어 받지 않는다.
  return menus.filter((menu) => menu.menuUrl?.startsWith('/') && !menu.menuUrl.startsWith('//'))
}

/**
 * 회원을 받아 메뉴를 불러오는 함수를 만든다. 결과는 apply 로 넘긴다.
 * 승인 회원이 아니거나 요청이 실패하면 빈 목록이라 머리글의 로그인·로그아웃만 남는다.
 */
export function createMenuLoader(fetchMenus, apply) {
  // 마지막 요청의 번호. 로그아웃하거나 계정을 바꾼 뒤에 온 이전 응답은 버린다.
  let latest = 0

  return async (member) => {
    const turn = ++latest
    apply([])
    if (!isApproved(member)) return
    try {
      const menus = await fetchMenus()
      if (turn === latest) apply(linkableMenus(menus))
    } catch {
      // 메뉴를 못 받아도 화면은 계속 쓸 수 있어야 하므로 비워 둔 채 넘어간다.
    }
  }
}
