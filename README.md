# mle-02-final-team2-frontend

한국으로 수입할 물건의 품목번호(HS 코드)를 찾아보도록 돕는 서비스의 **화면**이에요. MLE 2기 최종 프로젝트 2팀이 만들었어요. (Vue 3, Vite, Pinia)

글로 묻거나 사진을 올리면, 답과 근거를 보여 주고 번호를 트리에서 직접 고를 수 있어요. 답은 참고용이고 품목번호를 확정하지 않아요.

## 세 저장소는 이렇게 이어져요

```mermaid
flowchart LR
    U(["사용자"]) --> V["frontend<br/>Vue 화면"]
    V -->|"REST + 로그인 토큰"| S["backend<br/>Spring Boot"]
    S -->|"회원 정보"| O[("Oracle")]
    S -->|"내부 토큰"| F["fastapi<br/>AI 서버"]
    F -->|"근거 검색"| D[("Oracle / Neo4j")]
    F -->|"답변 생성"| L["LLM"]
```

| 저장소 | 하는 일 |
|---|---|
| [frontend](https://github.com/encore-ai-campus/mle-02-final-team2-frontend) | 화면. 로그인, 질문, 사진, 번호 고르기, 관리자 화면 |
| [backend](https://github.com/encore-ai-campus/mle-02-final-team2-backend) | 로그인과 권한 확인, 회원 DB, 질문·사진을 AI 서버에 전달 |
| [fastapi](https://github.com/encore-ai-campus/mle-02-final-team2-fastapi) | 근거 검색, LLM 으로 답 만들기, 사진 읽기 |

화면은 backend 만 부르고, fastapi 는 backend 만 불러요.

## 질문 하나가 지나가는 길

답을 만드는 데 시간이 걸려서, 먼저 접수 번호를 받고 끝날 때까지 2초마다 물어봐요.

```mermaid
sequenceDiagram
    participant V as Vue 화면
    participant S as Spring Boot
    participant F as FastAPI
    participant L as LLM
    V->>S: 질문 보내기
    S->>S: 승인 회원인지 확인
    S->>F: 질문 전달
    F-->>S: 접수 번호 (jobId)
    S-->>V: 접수 번호
    F->>F: 근거 검색
    F->>L: 근거를 주고 답 요청
    L-->>F: 답
    loop 끝날 때까지
        V->>S: 끝났나요?
        S->>F: 상태 확인
        F-->>S: 진행 단계 또는 결과
        S-->>V: 진행 단계 또는 결과
    end
```

## 핵심 흐름

### 질문

`AskPanel.vue`(화면) → `useTradeChat.js`(대화 상태) → `api/trade.js`(서버 호출) 순서예요. 답이 올 때까지 진행 단계와 지난 시간을 보여 줘요.

### 사진

1. 촬영하거나 파일을 골라요(최대 3장). 미리보기에서 돌리거나 지워요.
2. 브라우저가 사진을 줄여 JPEG 로 다시 저장해서 보내요. 위치 정보(EXIF)가 빠져요.
3. 읽은 품명·재질·용도를 **사용자가 확인하고 고친 뒤** 질문해요.

### 트리와 근거

- 트리는 류 → 호 → 소호 → 10자리 순서예요. 펼치기와 검색은 화면에서만 해요.
- 번호를 고르면 검토 카드가 나오고, 다시 고를 수 있어요.
- "근거"를 펼치면 원문과 세율 표를 볼 수 있어요.

### 로그인, 승인, OTP

- 구글 버튼으로 로그인해요. 토큰은 `sessionStorage` 에 있어 탭을 닫으면 로그아웃돼요.
- 승인 대기·거절 회원에게는 안내 화면만 보여요.
- 관리자는 OTP 를 확인한 뒤 회원 관리 화면에서 승인·거절해요.
- 화면에서 막는 것은 안내용이에요. 실제 차단은 backend 가 해요.

## 폴더 구조와 주요 파일

```
src/
  views/         주소마다의 화면 (첫 화면, 관리자)
  components/    화면 조각 (photo/, trade/)
  composables/   상태를 가진 흐름 (로그인, 대화, 사진, 관리자)
  api/           서버 주소와 호출
  utils/         화면과 떼어 둔 계산 (트리, 근거 글, 사진)
  auth/          토큰 보관, 권한 판정
  router/        주소와 화면 연결, 화면 보호
  stores/        Pinia 전역 상태
  assets/styles/ 공통 CSS (색·간격 변수, 공통 버튼)
tests/           단위 테스트
docs/            주석 가이드
```

컴포넌트 스타일은 같은 이름의 `.scss` 파일에 있어요.

| 먼저 볼 파일 | 내용 |
|---|---|
| `main.js`, `App.vue` | 시작점과 전체 틀 |
| `views/main/MainView.vue` | 첫 화면 |
| `components/AskPanel.vue` | 질문 창 |
| `components/trade/TradeAnswer.vue` | 답 하나 |
| `components/trade/CodeTree.vue` | 번호 고르기 트리 |
| `api/requestClient.js` | 모든 서버 요청이 지나는 곳 |

## 로컬에서 실행하기

Node `^20.19.0` 또는 `>=22.12.0` 이 필요해요.

```bash
npm install
cp .env.example .env.local
npm run dev     # http://localhost:5173
```

- 값이 비어 있어도 첫 화면은 떠요. 로그인 버튼만 꺼져 있어요.
- 로그인하려면 backend 가 떠 있어야 하고, 접속 주소가 Google Cloud 의 승인된 JavaScript 원본에 있어야 해요.
- 포트가 5173 이 아니면 로그인과 backend 호출이 막혀요.
- 값을 바꾸면 `npm run dev` 를 다시 시작해요.

## 환경변수

| 이름 | 예시 | 용도 |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8080` | backend 주소 |
| `VITE_GOOGLE_CLIENT_ID` | `<클라이언트 ID>` | 구글 로그인. backend 설정과 같아야 해요 |

`VITE_` 값은 빌드 결과에 들어가 브라우저에 공개돼요. 비밀값은 넣지 않아요.

## 테스트

```bash
npm test
npm run build
```

## 말 풀이

| 말 | 뜻 |
|---|---|
| 컴포넌트 | 화면 한 조각 (`.vue` 파일) |
| props | 부모가 자식 컴포넌트에 넘기는 값 |
| emit | 자식이 부모에게 알리는 신호 |
| ref / reactive | 바뀌면 화면도 다시 그려지는 값 |
| computed | 다른 값으로 계산한 값 |
| watch | 값이 바뀔 때 실행할 일 |
| composable | `use...` 함수. 상태와 다루는 함수를 묶은 것 |
| HS 코드(품목번호) | 수입 물건에 붙이는 번호 |

## 개발 규칙

주석은 [주석 가이드](docs/COMMENT_GUIDE.md)를 따르고, 형식은 `npm run format` 으로 맞춰요. import 는 정적으로만 해요. 빌드의 난독화가 지연 로딩 파일을 빠뜨릴 수 있어요.

## 배포

배포는 관리자가 Jenkins 로 수동 배포해요.
