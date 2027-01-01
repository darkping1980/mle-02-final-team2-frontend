# mle-02-final-team2-frontend

MLE 2기 최종 프로젝트 2팀의 화면 (Vue 3, Vite, Pinia). 구글 로그인, 품목분류 질문과 답변, 관리자의 회원 승인과 OTP 화면을 담는다.

## 구조

```mermaid
flowchart LR
    V["Vue 화면<br/>frontend (이 저장소)"] -->|REST + 자체 JWT| S["Spring Boot<br/>backend"]
    S --> O[("Oracle")]
    S -->|내부 토큰| F["FastAPI<br/>fastapi"]
    F --> L["LLM"]
```

화면은 백엔드만 부른다. AI 서버를 직접 부르지 않는다.

## 폴더 구조

```
src/
  views/         라우트 화면 (main, admin)
  components/    머리글, 로그인 버튼, 질문 창, 사진으로 묻기(photo/) 등
  api/           서버 통신 (요청 객체, 응답 해석, 질문 작업)
  composables/   Vue 상태를 가진 흐름 (로그인, 대화, 사진)
  utils/         화면과 떼어 둔 계산 (트리, 근거 글, 사진 크기 등)
  auth/          토큰 보관, 회원·권한 판정
  router/        경로와 화면 보호
  stores/        Pinia 전역 상태
  assets/styles/ 공통 CSS (색·간격 변수, 기본값, 공통 버튼)
tests/           node --test 단위 테스트
docs/            주석 가이드
```

- import 는 정적으로 한다. 빌드의 난독화가 지연 로딩 파일을 빠뜨릴 수 있다.
- 화면 보호는 안내용이다. 데이터 접근은 백엔드가 토큰으로 막는다.

## 로컬 실행

Node `^20.19.0` 또는 `>=22.12.0` 이 필요하다.

```bash
npm install
npm run dev     # http://localhost:5173
```

- `.env.example` 을 `.env.local` 로 복사해 채운다. 비어 있어도 첫 화면은 뜨고 로그인 버튼만 비활성화된다. 값을 바꾸면 `npm run dev` 를 다시 시작한다.
- 로그인하려면 접속 주소가 Google Cloud 의 승인된 JavaScript 원본에 있어야 한다.
- 개발 서버가 5173 이 아닌 포트로 뜨면 로그인과 백엔드 호출(CORS)이 동작하지 않는다.
- 주석 규칙: [docs/COMMENT_GUIDE.md](docs/COMMENT_GUIDE.md), 코드 형식: `npm run format`

## 환경 변수

| 이름 | 용도 |
|---|---|
| `VITE_API_BASE_URL` | 백엔드 주소 |
| `VITE_GOOGLE_CLIENT_ID` | 구글 로그인 클라이언트 ID. 백엔드 설정과 같아야 한다 |

`VITE_` 값은 빌드할 때 결과물에 들어가 브라우저에 공개된다. 비밀값은 넣지 않는다.

## 테스트

```bash
npm test
npm run build
```

## 배포

배포는 Jenkins 에서 수동으로 실행한다. `main` 에 병합해도 자동으로 배포되지 않는다.

`404.html` 을 추가하면 새로 고침이 깨지므로 두지 않는다.
