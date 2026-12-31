# mle-02-final-team2-frontend
MLE 2기 최종 프로젝트 2팀 프론트엔드 (Vue.js)


## 실행

Node `^20.19.0` 또는 `>=22.12.0` 이 필요하다.

```bash
npm install
npm run dev     # http://localhost:5173
npm test
npm run build
```

- 환경 변수: `.env.example` 을 `.env.local` 로 복사해 채운다. 비어 있어도 첫 화면은 뜨고 로그인 버튼만 비활성화된다.
- 주석 규칙: [docs/COMMENT_GUIDE.md](docs/COMMENT_GUIDE.md)

### 구글 로그인 설정

| 키 | 값 |
|---|---|
| `VITE_GOOGLE_CLIENT_ID` | `876140028066-aosrp38uhr78qfgr9onn9rva4tm5capi.apps.googleusercontent.com` (공개 값). 백엔드의 `app.google.client-id` 와 같아야 한다. 보안 비밀은 넣지 않는다. |
| `VITE_API_BASE_URL` | `http://localhost:8080` |

- 값을 바꾸면 `npm run dev` 를 다시 시작한다.
- 로그인은 Google Identity Services 버튼에서 ID 토큰을 받아 백엔드 `POST /api/auth/google` 에 보내고, 백엔드가 발급한 토큰을 `sessionStorage` 에 보관하는 방식이다. 로그인할 주소는 Google Cloud 의 승인된 JavaScript 원본에 있어야 한다.
- 토큰은 1시간 뒤 만료된다. 만료되거나 탭을 닫으면 다시 로그인한다.
- 개발 서버가 5173 이 아닌 포트로 뜨면 로그인과 백엔드 호출(CORS)이 동작하지 않는다.

## 배포 (Cloudflare Pages)

- 팀 저장소 `main` 에 병합하면 배포용 포크의 `main` 이 주기적으로 동기화되고, Cloudflare Pages 가 운영 사이트를 자동 배포한다.
- 빌드 명령 `npm run build`, 출력 폴더 `dist`
- Pages 환경 변수: `NODE_VERSION`, `VITE_API_BASE_URL`, `VITE_GOOGLE_CLIENT_ID`. `VITE_` 값은 빌드할 때 들어가므로 바꾼 뒤 다시 배포한다.
- `404.html` 이 없으면 Pages 가 모든 경로에 `index.html` 을 돌려주므로 SPA 용 리디렉션 파일은 두지 않는다. `404.html` 을 추가하면 새로 고침이 깨진다.
- 운영 백엔드의 `app.cors.allowed-origins` 에 사이트 주소가 있어야 한다.
