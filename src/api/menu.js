// 메뉴 API. 머리글이 로그인한 회원의 메뉴를 받을 때 쓴다.
import requestClient from '@/api/requestClient'

/** 내 권한으로 볼 수 있는 메뉴 목록 [{menuId, parentMenuId, menuNm, menuUrl, sortNo}] */
export const getMenus = () => requestClient.get('/api/menus')
