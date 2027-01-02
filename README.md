# mle-02-final-team2-frontend

한국으로 수입할 물건의 품목번호(HS 코드, 수입 물건의 종류를 나타내는 번호)를 찾아보도록 돕는 서비스의 **화면**입니다. MLE 2기 최종 프로젝트 2팀이 만들었습니다. (Vue 3, Vite, Pinia)

글로 묻거나 사진을 올리면, 답과 근거를 보여 주고 번호를 트리(단계별로 펼치는 목록)에서 직접 고를 수 있습니다. 답은 참고용이며 품목번호를 확정하지 않습니다.

- **Vue**: 웹 화면을 만드는 도구입니다.
- **Vite**: 개발 서버를 띄우고 배포용 파일을 만드는 도구입니다.
- **Pinia**: 여러 화면이 함께 쓰는 값을 보관하는 도구입니다.

## 세 저장소의 연결

서비스는 화면, API 서버(요청을 받아 결과를 돌려주는 프로그램), AI 서버 세 저장소로 나뉘어 있습니다. 아래 그림은 사용자의 요청이 어느 순서로 전달되는지 보여 줍니다.

```mermaid
flowchart LR
    U(["사용자"]) --> V["frontend<br/>Vue 화면"]
    V -->|"REST + 로그인 토큰"| S["backend<br/>Spring Boot"]
    S -->|"회원 정보"| O[("Oracle")]
    S -->|"내부 토큰"| F["fastapi<br/>AI 서버"]
    F -->|"근거 검색"| D[("Oracle / Neo4j")]
    F -->|"답변 생성"| L["LLM"]
```

그림의 **Spring Boot** 와 **FastAPI** 는 서버를 만드는 도구이고, **REST** 는 웹 주소로 요청을 주고받는 방식입니다. **토큰**은 요청한 쪽을 확인하는 문자열입니다. **Oracle** 과 **Neo4j** 는 데이터베이스(DB)이고, **LLM** 은 글을 읽고 답을 쓰는 AI 모델입니다.

각 저장소가 맡은 일은 아래 표와 같습니다. 이 문서는 첫 번째 줄의 frontend 를 설명합니다.

| 저장소 | 하는 일 |
|---|---|
| [frontend](https://github.com/encore-ai-campus/mle-02-final-team2-frontend) | 화면. 로그인, 질문, 사진, 번호 고르기, 관리자 화면 |
| [backend](https://github.com/encore-ai-campus/mle-02-final-team2-backend) | 로그인과 권한 확인, 회원 DB, 질문·사진을 AI 서버에 전달 |
| [fastapi](https://github.com/encore-ai-campus/mle-02-final-team2-fastapi) | 근거 검색, LLM 으로 답 만들기, 사진 읽기 |

화면은 backend 만 부르고, fastapi 는 backend 만 부릅니다.

## 질문 하나가 지나가는 길

답을 만드는 데에는 시간이 걸립니다. 그래서 먼저 접수 번호를 받고, 끝날 때까지 2초마다 상태를 확인합니다.

```mermaid
sequenceDiagram
    participant V as Vue 화면
    participant S as Spring Boot
    participant F as FastAPI
    participant L as LLM
    V->>S: 질문을 보냅니다
    S->>S: 승인 회원인지 확인합니다
    S->>F: 질문을 전달합니다
    F-->>S: 접수 번호(jobId)를 줍니다
    S-->>V: 접수 번호를 줍니다
    F->>F: 근거를 검색합니다
    F->>L: 근거를 주고 답을 요청합니다
    L-->>F: 답을 줍니다
    loop 끝날 때까지
        V->>S: 끝났는지 묻습니다
        S->>F: 상태를 확인합니다
        F-->>S: 진행 단계 또는 결과를 줍니다
        S-->>V: 진행 단계 또는 결과를 줍니다
    end
```

## 핵심 흐름

### 질문

1. 승인 회원이 입력 칸에 질문을 씁니다. 승인되지 않은 사람에게는 입력 칸을 보이지 않아 헛된 요청을 막습니다.
2. 질문을 접수하고 작업 번호를 받습니다. 답을 만드는 동안 연결을 붙잡지 않기 위해서입니다.
3. 2초마다 상태를 확인합니다. 진행 단계와 지난 시간을 보여 줘야 멈춘 것이 아님을 알 수 있습니다.
4. 확인이 잠깐 실패하면 다시 시도하고, 연속 3번 실패하면 멈춥니다. 작업은 서버에서 계속되기 때문입니다.
5. 5분이 지나면 기다리기를 멈춥니다. 끝없이 기다리지 않게 하기 위해서입니다.
6. 답, 트리, 근거를 보여 줍니다. 사용자가 답을 직접 확인할 수 있어야 합니다.

### 사진

1. 촬영하거나 파일을 고릅니다(최대 3장). 품명이나 재질을 직접 쓰기 어려울 때를 위한 기능입니다.
2. 미리보기에서 돌리거나 지웁니다. 거꾸로인 사진은 틀리게 읽힐 수 있습니다.
3. 브라우저가 사진을 줄여 JPEG 로 다시 저장합니다. 전송 크기 제한을 지키고 위치 정보(EXIF, 사진에 함께 저장되는 촬영 정보)를 빼기 위해서입니다.
4. 한 장씩 보내 품명·재질·용도를 읽습니다. 서버의 부담을 줄이기 위해서입니다.
5. **사용자가 확인하고 고칩니다.** AI 가 잘못 읽을 수 있습니다.
6. 확인한 내용으로 질문합니다.

### 트리와 근거

1. 답에 담긴 트리를 류 → 호 → 소호 → 10자리 순서로 보여 줍니다. 큰 분류부터 좁혀 가야 고르기 쉽습니다.
2. 펼치기와 검색은 화면에서만 합니다. 이미 받은 자료라 서버를 다시 부를 필요가 없습니다.
3. 번호를 고르면 서버에 검토를 요청합니다. 고른 번호가 맞는지 확인해야 합니다.
4. 검토 카드가 나오고, 다시 고를 수 있습니다. 검토 의견을 보고 바꿀 수 있어야 합니다.
5. "근거"를 펼치면 원문과 세율 표를 봅니다. 답의 바탕을 확인하기 위해서입니다.

### 로그인, 회원 승인, 관리자 OTP

1. 구글 버튼으로 로그인합니다. 비밀번호를 이 서비스가 관리하지 않기 위해서입니다.
2. 받은 토큰(JWT, backend 가 서명한 로그인 증표)을 `sessionStorage`(탭을 닫으면 지워지는 브라우저 저장 공간)에 둡니다. 탭을 닫으면 로그아웃되게 하기 위해서입니다.
3. 승인 대기·거절 회원에게는 안내 화면만 보입니다. 지금 상태를 알고 기다릴 수 있어야 합니다.
4. 관리자는 회원 관리 화면에 가기 전에 OTP(인증 앱의 일회용 코드)를 확인합니다. 회원 관리는 중요한 권한이기 때문입니다.
5. 관리자가 회원을 승인·거절합니다. 확인 창을 거쳐 실수를 줄입니다.

화면에서 막는 것은 안내용입니다. 브라우저의 코드는 바꿀 수 있으므로 실제 차단은 backend 가 합니다.

## 폴더 구조

소스 코드는 `src/` 아래에 있습니다. 아래는 전체 모습이고, 이어서 폴더를 하나씩 설명합니다. 그림의 CSS 는 화면의 모양(색, 크기, 배치)을 정하는 언어입니다.

```
src/
  views/         주소마다의 화면 (첫 화면, 관리자)
  components/    화면 조각 (header/, board/, photo/, trade/)
  composables/   상태를 가진 흐름 (로그인, 메뉴, 대화, 사진, 관리자)
  api/           서버 주소와 호출
  utils/         화면과 떼어 둔 계산 (트리, 근거 글, 사진, 메뉴)
  auth/          토큰 보관, 권한 판정
  router/        주소와 화면 연결, 화면 보호
  stores/        Pinia 전역 상태
  assets/styles/ 공통 CSS (색·간격 변수, 공통 버튼)
tests/           단위 테스트
docs/            주석 가이드
```

컴포넌트(`.vue` 파일로 만든 화면 조각)의 스타일은 대부분 같은 이름의 `.scss` 파일(CSS 를 더 편하게 적는 형식의 파일)에 있습니다. `FollowUpQuestions.vue` 는 공통 파일인 `assets/styles/choice.css` 만 씁니다. `main.js` 는 앱의 시작점이고, `App.vue` 는 머리글·본문·바닥글의 틀입니다.

### views: 주소마다의 화면

주소 하나에 해당하는 화면입니다.

| 파일 | 역할 |
|---|---|
| `main/MainView.vue` | 첫 화면. 서버 상태를 보이고 승인 회원에게 질문 창을 엽니다 |
| `admin/AdminMembersView.vue` | 회원 목록과 승인·거절 화면입니다 |
| `admin/AdminOtpView.vue` | OTP 등록·확인 화면입니다 |
| `board/BoardView.vue` | 게시판. 페이지 트리와 읽기·편집 화면입니다 |

**다른 폴더와의 연결:** `router` 가 어느 화면을 보일지 정합니다. 화면은 `components` 를 배치하고 `composables` 에서 상태를 받습니다.

첫 화면은 `router` → `MainView` → `stores`(서버 상태 확인) → `AskPanel` 순서로 열립니다.

### components: 화면 조각

화면을 이루는 부품입니다.

| 파일 | 역할 |
|---|---|
| `AppHeader.vue`, `AppFooter.vue` | 머리글과 바닥글입니다 |
| `header/HeaderNav.vue`, `header/HeaderDrawer.vue` | 넓은 화면의 가로 메뉴와 좁은 화면의 옆 메뉴입니다 |
| `GoogleLoginButton.vue` | 구글 로그인 버튼입니다 |
| `ApprovalNotice.vue` | 승인 대기·거절 안내입니다 |
| `AskPanel.vue` | 질문 화면의 틀입니다 |
| `photo/PhotoPanel.vue`, `photo/PhotoReview.vue` | 사진 고르기와 읽은 내용 확인입니다 |
| `trade/TradeAnswer.vue` | 답 하나를 보여 줍니다 |
| `trade/ProgressSteps.vue` | 진행 단계와 지난 시간입니다 |
| `trade/CodeTree.vue`, `trade/CodeTreeNode.vue` | 번호 고르기 트리와 그 한 칸입니다 |
| `trade/SelectedCard.vue` | 고른 번호의 검토 카드입니다 |
| `trade/FollowUpQuestions.vue` | 되묻는 질문과 답 버튼입니다 |
| `trade/EvidenceList.vue` | 근거 목록입니다 |
| `board/PageTree.vue`, `board/PageEditor.vue` | 게시판의 페이지 트리와 편집기(Tiptap)입니다 |
| `board/PageAttachments.vue`, `board/attachImage.js` | 첨부 목록과 본문 그림입니다 |
| `board/PageTrash.vue` | 삭제한 페이지를 보고 복구하는 휴지통입니다. 관리자는 영구 삭제도 합니다 |
| `board/PageMove.vue` | 페이지의 순서와 상위 페이지를 바꾸는 메뉴입니다 |
| `board/PageHistory.vue`, `board/PageComments.vue` | 페이지의 버전 이력과 댓글입니다 |

**다른 폴더와의 연결:** 부모가 props(자식에게 넘기는 값)를 주고, 자식은 emit(부모에게 보내는 신호)으로 알립니다. 서버 요청은 직접 하지 않고 `composables` 에 맡깁니다.

질문은 `AskPanel`(입력) → `ProgressSteps`(대기) → `TradeAnswer`(답) → `CodeTree`·`SelectedCard`·`EvidenceList` 순서로 지나갑니다.

### composables: 상태를 가진 흐름

화면이 쓰는 값과 그 값을 다루는 함수를 묶었습니다. 이름이 `use` 로 시작합니다.

| 파일 | 역할 |
|---|---|
| `useAuth.js` | 로그인 회원, 로그인, 로그아웃입니다 |
| `useTradeChat.js` | 대화 목록과 질문 전송입니다 |
| `usePhotos.js` | 사진 목록과 읽기입니다 |
| `useAdminMembers.js` | 회원 목록과 승인·거절입니다 |
| `useAdminOtp.js` | OTP 등록·확인 단계입니다 |
| `useBoard.js`, `useBoardPage.js` | 게시판 트리와 페이지의 저장·이동·삭제·복구입니다 |
| `usePageDrag.js` | 페이지 목록의 끌어서 놓기입니다 |
| `usePageAttachments.js` | 첨부 올리기·받기·삭제입니다 |
| `usePageHistory.js`, `usePageComments.js` | 버전 이력과 댓글입니다 |

**다른 폴더와의 연결:** `components`·`views` 가 가져다 쓰고, 서버 요청은 `api`, 계산은 `utils`, 토큰은 `auth` 에 맡깁니다.

질문은 `ask` 함수가 말풍선을 추가하고 → `api` 로 접수하고 → 진행 단계를 갱신하고 → 결과를 말풍선에 채우는 순서입니다.

### api: 서버 통신

서버의 주소와 호출은 이 폴더에만 둡니다.

| 파일 | 역할 |
|---|---|
| `requestClient.js` | 모든 요청이 지나는 곳. 토큰을 붙입니다 |
| `apiEnvelope.js` | 공통 응답에서 데이터와 오류를 꺼냅니다 |
| `auth.js` | 로그인과 내 정보입니다 |
| `trade.js` | 질문, 출처, 사진입니다 |
| `tradeJob.js` | 접수한 작업을 끝날 때까지 확인합니다 |
| `admin.js` | 회원 관리와 OTP 입니다 |
| `menu.js` | 내 권한으로 볼 수 있는 메뉴입니다 |
| `board.js` | 게시판의 페이지, 이력, 댓글입니다 |
| `health.js` | 서버 상태 확인입니다 |

**다른 폴더와의 연결:** `composables`, `stores`, `router` 가 부릅니다. 토큰은 `auth/tokenStore.js` 에서 읽습니다.

요청은 다음 순서로 지나갑니다.

1. `trade.js` 같은 파일의 함수를 부릅니다.
2. `requestClient.js` 가 주소를 만들고 토큰을 붙여 보냅니다.
3. 서버가 토큰을 거부하면(401) 저장한 로그인을 지웁니다.
4. `apiEnvelope.js` 로 데이터나 오류를 꺼냅니다.

### utils: 화면과 떼어 둔 계산

값을 받아 결과를 돌려주는 코드입니다. 화면 없이 테스트하기 쉽습니다.

| 파일 | 역할 |
|---|---|
| `codeTree.js` | 트리의 경로, 검색, 선택 완료를 판단합니다 |
| `evidenceText.js` | 근거 원문의 줄바꿈을 문단으로 정리합니다 |
| `menu.js` | 머리글 메뉴를 묶음 모양으로 만들고 불러옵니다 |
| `markdown.js` | 답의 Markdown(간단한 글 꾸밈 문법)을 HTML 로 바꿉니다 |
| `attach.js` | 첨부 형식·크기 제한과 본문 그림 주소 판정입니다 |
| `color.js` | 글자색·배경색 목록과 허용하는 색 표기입니다 |
| `pageContent.js` | 게시판 본문 크기 제한과 파일 붙여넣기 판정입니다 |
| `pageTree.js` | 게시판 트리, 상위 경로, 댓글 순서를 만듭니다 |
| `photo.js` | 줄일 크기, 읽은 결과 합치기, 질문 글을 만듭니다 |
| `shrinkPhoto.js` | 브라우저에서 사진을 돌리고 줄입니다 |

**다른 폴더와의 연결:** `components` 와 `composables` 가 부릅니다.

사진은 `photo.js`(파일 고르기) → `shrinkPhoto.js`(줄이기) → 서버 → `photo.js`(결과 합치기) 순서로 지나갑니다.

### auth: 토큰과 권한

로그인 정보를 보관하고 권한을 판정합니다.

| 파일 | 역할 |
|---|---|
| `googleIdentity.js` | 구글 로그인 스크립트를 불러옵니다 |
| `tokenStore.js` | 토큰을 저장하고 만료되면 지웁니다 |
| `member.js` | 승인 상태와 관리자 여부를 판정합니다 |
| `memberList.js` | 회원 목록의 표시 규칙입니다 |

**다른 폴더와의 연결:** `api`, `composables`, `router` 가 씁니다.

로그인은 `GoogleLoginButton` → `googleIdentity.js` → `useAuth` → `api/auth.js` → `tokenStore.js` 순서입니다.

### router: 주소와 화면

주소와 화면을 잇고, 들어갈 수 없는 화면을 막습니다.

| 파일 | 역할 |
|---|---|
| `index.js` | 주소 목록입니다 |
| `authGuard.js` | 로그인·관리자·OTP 를 확인합니다 |

**다른 폴더와의 연결:** `auth` 와 `api` 로 상태를 확인하고 `views` 를 보여 줍니다.

관리자 화면에 갈 때는 로그인 확인 → 관리자 확인 → OTP 확인 → 화면 순서입니다. OTP 전이면 OTP 화면으로, 나머지 실패는 첫 화면으로 보냅니다.

### stores: 전역 상태

여러 화면이 함께 쓰는 값입니다.

| 파일 | 역할 |
|---|---|
| `app.js` | backend 연결 상태를 보관합니다 |

**다른 폴더와의 연결:** `MainView` 가 읽고, 값은 `api/health.js` 로 가져옵니다. 첫 화면이 열리면 상태를 한 번 확인해 표시합니다.

### assets/styles: 공통 CSS

여러 컴포넌트가 함께 쓰는 모양입니다.

| 파일 | 역할 |
|---|---|
| `tokens.css` | 색·간격·모서리 값을 이름으로 정합니다 |
| `base.css` | 전체 기본 모양입니다 |
| `button.css`, `choice.css` | 공통 버튼(기본·주·삭제)과 선택 버튼입니다 |
| `utility.css` | 작은 도우미 모양입니다 |

**다른 폴더와의 연결:** `main.js` 와 컴포넌트의 style 줄에서 가져옵니다. 서버 요청과는 관계가 없습니다.

### tests: 테스트

`utils`, `auth`, `router`, `api` 의 판단을 화면 없이 확인합니다. 파일 이름은 `photo.test.js` 처럼 대상에 맞춥니다. 파일별로 확인하는 내용은 아래와 같습니다.

| 파일 | 역할 |
|---|---|
| `api-envelope.test.js` | 공통 응답 해석을 확인합니다 |
| `auth-guard.test.js` | 화면 보호를 확인합니다 |
| `code-tree.test.js` | 번호 고르기 트리의 판단을 확인합니다 |
| `evidence-text.test.js` | 근거 원문 정리를 확인합니다 |
| `markdown.test.js` | 답의 Markdown 변환을 확인합니다 |
| `member.test.js`, `member-list.test.js` | 권한 판정과 회원 목록 표시 규칙을 확인합니다 |
| `attach.test.js` | 첨부 제한과 그림 주소 판정을 확인합니다 |
| `page-content.test.js` | 본문 크기와 파일 판정을 확인합니다 |
| `page-tree.test.js` | 게시판 트리와 댓글 순서를 확인합니다 |
| `photo.test.js` | 사진 계산을 확인합니다 |
| `token-store.test.js` | 토큰 보관을 확인합니다 |
| `trade-job.test.js` | 질문 접수와 상태 확인 흐름을 확인합니다 |

## 로컬에서 실행하기

로컬 실행은 내 컴퓨터에서 화면을 띄워 보는 것입니다. Node(브라우저 밖에서 JavaScript 를 실행하는 프로그램) `^20.19.0` 또는 `>=22.12.0` 이 필요합니다.

```bash
npm install
cp .env.example .env.local
npm run dev     # http://localhost:5173
```

- 값이 비어 있어도 첫 화면은 뜹니다. 로그인 버튼만 꺼져 있습니다.
- 로그인하려면 backend 가 떠 있어야 하고, 접속 주소가 Google Cloud 의 승인된 JavaScript 원본(로그인을 허용한 화면 주소)에 있어야 합니다.
- 포트(한 컴퓨터에서 프로그램을 구별하는 번호)가 5173 이 아니면 로그인과 backend 호출이 막힙니다. 호출이 막히는 것은 CORS(다른 주소의 화면이 서버를 부를 수 있게 허용하는 규칙) 때문입니다.

## 설정 파일

> **주의:** 설정 파일(`.env.local`)은 커밋(변경 내용을 Git 에 기록하는 일)하지 마십시오. 저장소는 누구나 볼 수 있습니다.

1. 저장소 최상위 폴더에서 `.env.example` 을 `.env.local` 로 복사합니다. 이 파일은 `.gitignore`(커밋에서 빼는 목록)에 걸려 있습니다.
2. 아래 두 값을 채웁니다.
3. `npm run dev` 가 이 파일을 자동으로 읽습니다. 값을 바꾸면 다시 시작합니다.

환경 변수(프로그램 밖에서 넣어 주는 설정 값)는 두 개입니다. 예시는 **가짜 값**입니다.

| 이름 | 용도 | 값을 받는 곳 | 가짜 예시 | 없으면 |
|---|---|---|---|---|
| `VITE_API_BASE_URL` | backend 주소 | 로컬은 예시 값, 그 밖은 팀장 | `http://localhost:8080` | 로그인 버튼이 꺼지고 서버를 부르지 못합니다 |
| `VITE_GOOGLE_CLIENT_ID` | 구글 로그인. backend 설정과 같아야 합니다 | 팀장 | `<클라이언트 ID>` | 로그인 버튼이 꺼집니다 |

`VITE_` 값은 빌드(배포용 파일 만들기) 결과에 들어가 브라우저에 공개됩니다. 비밀값은 넣지 않습니다.

## 테스트

코드를 고친 뒤 기존 동작이 깨지지 않았는지, 배포용 파일이 만들어지는지 확인합니다.

```bash
npm test
npm run build
```

## 말 풀이

이 문서에 자주 나오는 말을 모았습니다.

| 말 | 뜻 |
|---|---|
| 컴포넌트 | 화면 한 조각입니다 (`.vue` 파일) |
| props | 부모가 자식 컴포넌트에 넘기는 값입니다 |
| emit | 자식이 부모에게 알리는 신호입니다 |
| ref / reactive | 바뀌면 화면도 다시 그려지는 값입니다 |
| computed | 다른 값으로 계산한 값입니다 |
| watch | 값이 바뀔 때 실행할 일입니다 |
| composable | `use...` 함수. 상태와 다루는 함수를 묶은 것입니다 |
| HS 코드(품목번호) | 수입 물건에 붙이는 번호입니다 |

## 개발 규칙

주석은 [주석 가이드](docs/COMMENT_GUIDE.md)를 따르고, 코드 형식은 `npm run format` 으로 맞춥니다. import(다른 파일의 코드 가져오기)는 정적으로만 합니다. 빌드의 난독화(코드를 읽기 어렵게 바꾸는 처리)가 필요할 때 불러오는 파일을 빠뜨릴 수 있습니다.

## 배포

배포는 만든 프로그램을 운영 서버에 올리는 일입니다. 관리자가 Jenkins(배포 작업을 실행하는 도구)로 수동 배포합니다.
