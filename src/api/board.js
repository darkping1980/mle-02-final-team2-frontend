// 게시판 API. 게시판 화면의 composable 들이 쓴다.
import requestClient from '@/api/requestClient'

const pages = (boardId) => `/api/boards/${encodeURIComponent(boardId)}/pages`
const page = (boardId, pageId) => `${pages(boardId)}/${encodeURIComponent(pageId)}`

/** 내가 읽을 수 있는 게시판 [{boardId, boardNm, boardDesc, canCreate, canUpdate, canDelete}] */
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

/** body: {parentBoardPageId, beforeBoardPageId} */
export const movePage = (boardId, pageId, body) =>
  requestClient.put(`${page(boardId, pageId)}/position`, body)

/** 휴지통의 페이지 영구 삭제(관리자). {pageCount, attachCount} */
export const purgePage = (boardId, pageId) =>
  requestClient.delete(`${page(boardId, pageId)}/permanent`)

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

const attachments = (boardId, pageId) => `${page(boardId, pageId)}/attachments`

export const getAttachments = (boardId, pageId) => requestClient.get(attachments(boardId, pageId))

/** 파일 바이트를 그대로 보낸다. 이름은 접속 로그에 남지 않게 헤더로 보낸다. onProgress(0~100) */
export const uploadAttachment = (boardId, pageId, file, onProgress) =>
  requestClient.upload(
    attachments(boardId, pageId),
    new Blob([file], { type: 'application/octet-stream' }),
    { headers: { 'X-File-Name': encodeURIComponent(file.name) }, onProgress },
  )

export const deleteAttachment = (boardId, pageId, attachNo) =>
  requestClient.delete(`${attachments(boardId, pageId)}/${attachNo}`)

/** 첨부 내용(Blob). path 는 attachPath 로 만든 값. 로그인 토큰이 필요해 주소를 바로 열 수 없다. */
export async function getAttachmentBlob(path) {
  const response = await requestClient.raw.get(path)
  if (!response.ok) throw new Error('파일을 받지 못했습니다.')
  return response.blob()
}
