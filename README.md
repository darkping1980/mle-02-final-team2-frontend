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
| `VITE_SUPABASE_URL` | `https://jtfbuvzfmeekjbzsahqu.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Supabase > Project Settings > API Keys 의 publishable(anon) 키. secret, service_role 키는 넣지 않는다. |
| `VITE_GOOGLE_CLIENT_ID` | `876140028066-aosrp38uhr78qfgr9onn9rva4tm5capi.apps.googleusercontent.com` (공개 값). 보안 비밀은 넣지 않는다. |
| `VITE_API_BASE_URL` | `http://localhost:8080` |

- 값을 바꾸면 `npm run dev` 를 다시 시작한다.
- 로그인은 Google Identity Services 버튼에서 ID 토큰을 받아 Supabase 에 넘기는 방식이다. 로그인할 주소는 Google Cloud 의 승인된 JavaScript 원본에 있어야 한다.
- 개발 서버가 5173 이 아닌 포트로 뜨면 로그인과 백엔드 호출(CORS)이 동작하지 않는다.
