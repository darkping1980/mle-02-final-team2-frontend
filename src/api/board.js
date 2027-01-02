// 게시판 API. 게시판 화면의 composable 들이 쓴다.
import requestClient from '@/api/requestClient'

const pages = (boardId) => `/api/boards/${encodeURIComponent(boardId)}/pages`
const page = (boardId, pageId) => `${pages(boardId)}/${encodeURIComponent(pageId)}`

/** 게시판 목록 [{boardId, boardNm, boardDesc}] */
export const getBoards = () => requestClient.get('/api/boards')

/** 페이지 트리의 평평한 목록 [{boardPageId, parentBoardPageId, title, sortNo}] */
export const getPages = (boardId) => requestClient.get(pages(boardId))

/** 내가 복구할 수 있는 삭제한 페이지 */
export const getDeletedPages = (boardId) => requestClient.get(`${pages(boardId)}/deleted`)

export const getPage = (boardId, pageId) => requestClient.get(page(boardId, pageId))

/** 조회 수 1 증가 */
export const countView = (boardId, pageId) => requestClient.post(`${page(boardId, pageId)}/views`)

/** body: {parentBoardPageId, title, contentTxt} */
export const createPage = (boardId, body) => requestClient.post(pages(boardId), body)

/** body: {title, contentTxt, versionNo} */
export const savePage = (boardId, pageId, body) => requestClient.put(page(boardId, pageId), body)

export const deletePage = (boardId, pageId, versionNo) =>
  requestClient.delete(page(boardId, pageId), { params: { versionNo } })

export const restorePage = (boardId, pageId) =>
  requestClient.post(`${page(boardId, pageId)}/restore`)

export const getVersions = (boardId, pageId) =>
  requestClient.get(`${page(boardId, pageId)}/versions`)

export const getVersion = (boardId, pageId, versionNo) =>
  requestClient.get(`${page(boardId, pageId)}/versions/${versionNo}`)

export const getComments = (boardId, pageId) =>
  requestClient.get(`${page(boardId, pageId)}/comments`)

/** body: {contentTxt, parentCommentNo} */
export const createComment = (boardId, pageId, body) =>
  requestClient.post(`${page(boardId, pageId)}/comments`, body)

export const deleteComment = (boardId, pageId, commentNo) =>
  requestClient.delete(`${page(boardId, pageId)}/comments/${commentNo}`)
