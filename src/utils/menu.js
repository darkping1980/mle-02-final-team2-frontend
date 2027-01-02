// 머리글 메뉴를 고르고 불러오는 규칙. 화면 없이 시험할 수 있게 useMenus 에서 나눴다.
import { isApproved } from '../auth/member.js'

// '//' 로 시작하면 다른 사이트 주소가 될 수 있어 받지 않는다.
const isPath = (url) => Boolean(url?.startsWith('/')) && !url.startsWith('//')

/**
 * 서버의 평평한 메뉴 목록을 머리글에 그릴 모양으로 바꾼다. 순서는 서버가 정한 그대로다.
 * 경로 없는 묶음 메뉴는 하위 메뉴가 있을 때만 남는다. 머리글은 두 층만 그린다.
 */
export function menuTree(menus) {
  if (!Array.isArray(menus)) return []
  return menus
    .filter((menu) => !menu.parentMenuId)
    .map((menu) => {
      const children = menus.filter(
        (child) => child.parentMenuId === menu.menuId && isPath(child.menuUrl),
      )
      return { ...menu, menuUrl: isPath(menu.menuUrl) ? menu.menuUrl : null, children }
    })
    .filter((menu) => menu.menuUrl || menu.children.length)
}

/** 지금 주소(path)가 이 메뉴나 그 하위 메뉴의 화면인지 */
export function isCurrentMenu(path, menu) {
  const url = menu.menuUrl
  if (url && (path === url || path.startsWith(`${url}/`))) return true
  return (menu.children ?? []).some((child) => isCurrentMenu(path, child))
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
      if (turn === latest) apply(menuTree(menus))
    } catch {
      // 메뉴를 못 받아도 화면은 계속 쓸 수 있어야 하므로 비워 둔 채 넘어간다.
    }
  }
}
