# ageiswork — 팀 운영 워크스페이스 (Cloudflare Workers + D1 + R2 + Workers AI)

주간 운영·태스크·회의록·데일리 스크럼·예산/회계(구매 승인·증빙·정산)를 한곳에서 관리하는 팀 협업 플랫폼입니다.
Supabase 백엔드를 **Cloudflare Workers + D1 + R2**로 옮겼고, V2에서 최초 설정 마법사·내 업무·빠른 등록·Workers AI 보조를 추가했습니다. (요구사항: [docs/PRD-v2.md](docs/PRD-v2.md))

| 구성 | 역할 |
|---|---|
| **Workers** (`src/`) | 인증(GoTrue 호환), RPC 45종(PostgREST 호환), 영수증 업로드/다운로드, 정적 UI 서빙 |
| **D1** (`migrations/`) | 계정·팀원·파트·업무 기록·마일스톤·스크럼·회계 데이터 |
| **R2** (`RECEIPTS`) | 구매 증빙 파일(PNG/JPG/PDF, 파일당 10 MiB, 비공개) |
| **Static Assets** (`public/`) | 소개 페이지 `/` (index.html / landing.css / landing.js), 앱 `/app/` (app/index.html / style.css / app.js) |
| **Workers AI** (`AI`) | 회의록 → 후속 업무 제안, 주간 요약 초안, 펄스 핵심 변화 요약 (선택) |

프런트엔드의 supabase-js 클라이언트가 같은 오리진의 `/auth/v1/*`, `/rest/v1/rpc/*`, `/storage/v1/*`를 호출하고, Worker가 이를 D1/R2로 처리합니다.
그래서 UI 번들은 접속 주소 설정 외에는 거의 수정하지 않았습니다(아래 "프런트엔드 변경 사항" 참고).

## 빠른 시작 (로컬)

```bash
npm install
echo "JWT_SECRET=$(openssl rand -hex 32)" > .dev.vars
npm run db:migrate:local
npm run dev            # http://127.0.0.1:8787
```

처음 가입한 계정이 **소유자(owner)** 가 되고, 로그인하면 **워크스페이스 설정 마법사**가 열립니다. 프로젝트·팀 이름, 업무 파트(템플릿: 기본 / 게임 개발 / 제품·서비스), 팀원 초대(이메일을 적으면 가입 시 자동 연결), 근거 정책, 첫 마일스톤을 한 번에 정해요. (`OWNER_EMAIL`을 지정하면 그 이메일만 소유자가 될 수 있어요.)

E2E 테스트(서버 실행 중):

```bash
npm run test:e2e
```

## Cloudflare 배포

```bash
npx wrangler login
npx wrangler d1 create ageiswork             # 출력된 database_id를 wrangler.jsonc에 붙여넣기
npx wrangler r2 bucket create ageiswork
npx wrangler secret put JWT_SECRET           # 32자 이상 랜덤 문자열 (openssl rand -hex 32)
npx wrangler secret put VAPID_PRIVATE_KEY    # 선택: 웹 푸시 (npx web-push generate-vapid-keys의 Private Key)
npx wrangler secret put PLATFORM_ADMINS      # Sysnal Pulse 관리자 콘솔을 볼 이메일 (쉼표로 구분). 공개 저장소라 이메일은 코드가 아닌 시크릿으로 둡니다
npx wrangler secret put POLAR_ACCESS_TOKEN   # 선택: Polar 결제 (조직 액세스 토큰)
npx wrangler secret put POLAR_WEBHOOK_SECRET # 선택: Polar 웹훅 서명 시크릿
npm run db:migrate:remote
npm run deploy
```

현재 설정: 사용자 도메인 `pulse.sysnal.com`(Sysnal Pulse)과 기존 `ageiswork.hahaogames.com` (`routes`, 두 zone 모두 같은 Cloudflare 계정에 있어야 함), D1 `ageiswork`, R2 `ageiswork`, Workers AI 바인딩 `AI`.

웹 푸시: 공개키는 `wrangler.jsonc`의 `VAPID_PUBLIC_KEY`에 있고, 짝이 되는 개인키를 `VAPID_PRIVATE_KEY` 시크릿으로 넣어야 켜집니다. 한 번 정한 키 쌍은 바꾸지 마세요(바꾸면 모든 구독이 무효가 됩니다). 아침 마감 알림은 cron `41 23 * * *`(08:41 KST)로 보냅니다.

### Sysnal Pulse 멀티 테넌시 (docs/PRD-pulse.md)

- 워크스페이스마다 Durable Object(SQLite) 하나에 데이터를 따로 저장합니다(`WORKSPACES` 바인딩, `src/workspace-do.js`). 첫 배포 때 `wrangler deploy`가 Durable Object 클래스를 만듭니다(`migrations` 태그 `v1`).
- D1은 플랫폼 DB입니다: 계정, 워크스페이스 목록(`workspaces`), 소속(`workspace_users`), 그리고 기존 팀 데이터(워크스페이스 `main`). 마이그레이션 `0015_platform.sql`을 꼭 적용하세요.
- `TENANCY: "multi"`(wrangler.jsonc)에서는 새 가입자가 자기 워크스페이스를 만들고(14일 체험), 기존 팀의 승인 대기열에 나타나지 않습니다. 기존 팀과 팀원은 그대로 `main`에서 일합니다.
- 전체 통합 관리자: `PLATFORM_ADMINS` 시크릿에 넣은 이메일로 로그인하면 워크스페이스 선택 메뉴의 **Pulse 관리자 콘솔**(`/app/#platform`)에서 어떤 PM이 어떤 프로젝트를 만들었는지, 팀원 수·기록 수·체험 기간·최근 활동을 보고 워크스페이스를 중지/재개할 수 있어요.
- 워크스페이스 스키마를 바꿀 때는 `migrations/`에 SQL을 추가하고 `src/workspace-do.js`의 `WORKSPACE_MIGRATIONS`에도 넣으세요.

### Polar 결제 (docs/PRD-pulse.md P3)

1. Polar(먼저 `sandbox.polar.sh`에서 시험)에서 상품 Team · Growth · Scale을 월간·연간으로 만들고, 가격은 **좌석(seat) 기반**으로 정합니다(팀원 1명당 $8/$6, $15/$12, $22/$18). 끝난 프로젝트 보관용 **Archive** 상품(워크스페이스당 정액 $5/월, $48/년, 좌석 1)도 만듭니다.
2. 상품 ID를 `wrangler.jsonc`의 `POLAR_PRODUCTS`에 JSON으로 넣습니다: `{"team":{"month":"…","year":"…"},"growth":{…},"scale":{…},"archive":{"month":"…","year":"…"}}`. 비어 있으면 결제 화면에 "결제 준비 중"이 보이고 체험만 동작합니다.
3. 조직 액세스 토큰을 `POLAR_ACCESS_TOKEN` 시크릿으로 넣습니다.
4. 웹훅 엔드포인트 `https://pulse.sysnal.com/billing/polar/webhook`을 등록하고(이벤트: `subscription.*`), 서명 시크릿을 `POLAR_WEBHOOK_SECRET` 시크릿으로 넣습니다.
5. 마이그레이션 `0016_billing.sql`을 적용합니다(`npm run db:migrate:remote`).
6. 시험이 끝나면 `POLAR_SERVER`를 `"production"`으로 바꾸고 운영용 상품 ID·토큰·웹훅 시크릿으로 교체합니다.

체험(14일)이 끝나고 요금제가 없으면 워크스페이스는 읽기 전용이 됩니다(기록·내보내기는 그대로). 관리자 콘솔에서 체험을 14일 연장하거나 바로 끝낼 수 있습니다. Polar는 한국 판매자에게도 정산합니다. 결제를 열기 전에 개인정보 처리방침·이용약관 페이지를 준비하세요.

배포 직후 **바로 본인 계정으로 가입**해 소유자 자리를 차지하세요. 공개 URL이므로 배포 전에 `npx wrangler secret put OWNER_EMAIL`로 소유자 이메일을 먼저 지정해 두는 것을 권장합니다(저장소에 이메일이 남지 않도록 시크릿으로 둡니다).

GitHub Actions로 배포하려면 저장소 Secrets에 `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`를 등록하고 Actions 탭에서 **Deploy to Cloudflare**를 수동 실행하세요.

### Google 로그인

로그인 화면의 **Google로 계속하기**로 가입·로그인합니다. 이메일·비밀번호 로그인은 "이메일로 로그인" 아래에 그대로 남아 있습니다.

1. [Google Cloud Console](https://console.cloud.google.com/apis/credentials)에서 **OAuth 클라이언트 ID**(웹 애플리케이션)를 만듭니다.
2. **승인된 리디렉션 URI**를 추가합니다.
   - `https://pulse.sysnal.com/auth/v1/callback`
   - `https://ageiswork.hahaogames.com/auth/v1/callback` (기존 주소를 계속 쓸 때)
   - (로컬) `http://127.0.0.1:8787/auth/v1/callback` — 로컬에서는 `.dev.vars`에 `PUBLIC_URL=http://127.0.0.1:8787`도 넣어 주세요(`wrangler dev`가 요청 호스트를 운영 도메인으로 바꾸기 때문).
3. Worker에 `GOOGLE_CLIENT_ID`와 `GOOGLE_CLIENT_SECRET`을 등록합니다. 시크릿 등록 또는 대시보드 → 변수에서 **암호화** 유형을 쓰세요.

- Google에서 인증한 이메일로 계정을 찾고, 없으면 새로 만듭니다. `OWNER_EMAIL`과 같은 이메일이면 소유자가 되고, 팀원 초대 이메일이면 팀에 자동으로 연결됩니다.
- 상태값(state)은 HMAC으로 서명하고 쿠키의 nonce와 대조합니다. ID 토큰은 aud·iss·exp·nonce·email_verified를 검사합니다.
- 두 값이 없으면 Google 버튼이 나타나지 않고 이메일 로그인만 보입니다.

### AI 보조: KRAFTON Raon + Workers AI(선택)

- **KRAFTON Raon**: [Raon 콘솔](https://raon-console.krafton.ai/api-keys)에서 API 키를 만들어 `RAON_API_KEY`(또는 `RAON_API`) 시크릿으로 등록하면 Raon(`raon-1-mini`, OpenAI 호환 `https://raon-api.krafton.ai/v1`)을 먼저 사용합니다. 현재 Raon API는 한시적 무료이고 사용자별 한도가 있습니다.
- **Workers AI**: `"ai": { "binding": "AI" }`. Raon 키가 없거나 Raon이 실패·한도 초과일 때 자동으로 이어서 처리합니다.
- `vars.AI_PROVIDER`: `auto`(기본) / `raon` / `workers`. 모델은 `RAON_MODEL`, `AI_MODEL`로 바꿀 수 있습니다.

**AI 제안함 (V3)**: 제안은 `ai_suggestions`에 쌓이고, 받는 사람이 홈의 "AI 제안" 카드에서 적용·고쳐서 적용·넘기기를 고르기 전까지 아무 기록도 바꾸지 않습니다. 적용하면 일반 수정과 같은 이력이 남고 `via`에 제안 ID가 기록됩니다.

| 제안 | 만드는 방식 | 언제 |
|---|---|---|
| 정체 감지 | 규칙 | 진행 중인 내 태스크가 24시간 넘게 그대로일 때, 홈을 열면 (`vars.STALL_HOURS`로 조정) |
| 회의 후속 업무 | AI | 새 회의록 저장 시 백그라운드로, 또는 회의록의 AI 버튼 |
| 체크인 정리 | 규칙 | 오후 체크인을 제출했는데 미완료 목표가 있을 때 |

관리자는 프로젝트 설정에서 유형별로 끄거나 `Workers AI만 사용`(기록을 KRAFTON API로 보내지 않음)을 고를 수 있고, 팀원은 "이런 제안은 그만 보기"로 숨길 수 있습니다(나 탭에서 다시 켜기).

AI 보조 버튼은 둘 중 하나라도 연결되어 있으면 나타나고, 팀원당 시간당 30회로 제한됩니다. AI는 초안만 만들고 저장은 사용자가 확인한 뒤에 합니다. 로컬 `wrangler dev`에서도 AI 바인딩은 원격 Workers AI를 호출하므로 요금이 발생할 수 있어요.

### 메일(선택)

`RESEND_API_KEY`(secret)와 `MAIL_FROM`(vars)을 설정하면 가입 확인 메일·비밀번호 재설정 메일을 [Resend](https://resend.com)로 보냅니다.

- 설정하지 않으면: 가입 즉시 이메일 인증된 것으로 처리되고(관리자 승인은 그대로 필요), 비밀번호 재설정 메일은 비활성화됩니다.

## 프런트엔드 개발 (web/src → public/app.js)

UI 소스는 `web/src/*.js`에 있고, `public/app.js`는 빌드 결과물입니다. **`public/app.js`를 직접 고치지 마세요.**

```bash
npm run build          # web/src → public/app.js (esbuild, supabase-js 2.119.2 포함)
npm run check:build    # public/app.js가 소스와 일치하는지 확인 (CI에서도 실행)
npm run i18n           # 한국어 UI 문자열 추출(i18n/keys.json) → i18n/en.json으로 web/src/02-i18n-en.js 생성
npm run check:i18n     # 영어가 없는 UI 문자열이 있으면 실패 (CI에서도 실행)
```

- **영어 UI**: 소스의 한국어 문구는 그대로 두고 `i18n/en.json`에 영어를 넣습니다. 새 한국어 문구를 추가하면 `npm run i18n` → `npm run check:i18n`이 알려 주는 키를 `i18n/en.json`에 추가하고 다시 `npm run i18n`, `npm run build` 하세요. 자세한 규칙은 `docs/PRD-pulse.md` P4.

- 파일은 이름 순서(`00-config` … `24-boot`)대로 하나로 합쳐지고, 원래 번들처럼 **한 스코프를 공유**합니다. 다른 파일의 함수·변수를 그대로 쓸 수 있습니다. V3 작업에서 파일별 ES 모듈(import/export)로 하나씩 옮길 예정입니다.
- `15-fflate.vendor.js`는 ZIP 내보내기에 쓰는 [fflate](https://github.com/101arrowz/fflate)(MIT)의 일부를 그대로 옮긴 것입니다.
- 화면 색은 `public/style.css`의 디자인 토큰(`--bg`, `--accent`, `--good-text` 등)만 쓰세요. 디자인 템플릿은 `[data-theme="…"]` 블록에서 토큰 값만 바꿉니다. 새 템플릿을 추가하려면 그 블록과 `web/src/40-themes.js`의 `themes`, `src/rpc/workspace.js`의 `THEMES`에 같은 id를 넣으세요.
- 소스를 바꾸면 `npm run build` 후 `public/app.js`도 함께 커밋하세요. Cloudflare 자동 배포는 커밋된 `public/app.js`를 그대로 씁니다.

## 릴리스 절차 (업데이트 알림)

버전을 올릴 때마다 앱 상단에 **New vX.Y.Z** 알림이 뜨고, **업데이트 소식** 화면에 변경 이력과 로드맵이 보입니다.

1. `package.json`의 `version`을 올립니다. (예: 2.1.0 → 2.2.0)
2. `public/app.js`의 `APP_VERSION`을 같은 값으로 바꿉니다.
3. `public/changelog.json`의 `releases` 맨 앞에 항목(`version`, `date`, `title`, `notes`)을 추가하고, 필요하면 `roadmap`(진행 중·예정·완료)을 갱신합니다.
4. `npm run check:release`로 세 값이 맞는지 확인합니다. `npm run deploy`와 GitHub Actions(Checks·Deploy)도 이 검사를 먼저 실행합니다.

- 팀원이 알림을 닫으면 다음 버전까지 다시 뜨지 않아요(브라우저별 저장).
- 앱을 연 채로 새 버전이 배포되면 5분 안에 "새 버전이 배포됐어요 · 새로고침" 알림으로 바뀝니다.

## 계정·권한 흐름

1. 팀원이 이메일로 가입 → "팀원 승인 대기" 화면
2. 관리자가 **팀·파트 설정 → 팀원 추가**로 비활성 팀원 자리를 만들고, **가입 승인**에서 계정을 그 자리에 연결
   - 또는 팀원 자리에 가입 이메일을 미리 입력하고 "계정 활성화"를 켜 두면 가입 시 자동 연결
3. 권한: 소유자 / 공동 관리자 / 팀원, 회계 담당자는 별도 지정(회계 권한)
4. **파트 리드 (V3)**: 팀원 수정에서 "리드로 맡은 파트"를 고르면 그 파트의 주요 결정을 확정하고 그 파트 기록을 수정할 수 있어요. 마일스톤·예산·팀 설정은 관리자만 바꿔요.
5. **DRI (V3)**: 태스크·주요 결정에 최종 책임자를 지정하면(비우면 담당자) 그 사람이 기록을 수정할 수 있고 홈의 "나에게 온 요청"에서 받아요.

## 주요 설계

- **낙관적 잠금**: 모든 수정은 `version`을 비교하고, D1 batch(트랜잭션) 안의 가드 문으로 충돌 시 전체를 롤백합니다. (`src/lib.js`의 `guard`)
- **감사 이력**: 업무 기록·마일스톤·스크럼·회계 이벤트마다 변경 전/후를 기록합니다.
- **영수증**: `reserve → R2 업로드 → commit` 3단계. commit 시 R2 객체의 크기와 파일 시그니처(PNG/JPEG/PDF)를 검사합니다. 열람은 관리자·회계 담당·해당 구매의 신청자/구매자/사용자만 가능합니다.
- **인증**: PBKDF2(SHA-256, 100k) 비밀번호, HS256 JWT(1시간) + 회전되는 refresh token(30일), 로그인 시도 제한(15분 10회).
- **단일 워크스페이스**: 한 배포 = 한 팀. 여러 팀이면 Worker/D1을 팀별로 하나씩 배포하세요.

## 디렉터리

```
src/
  index.js          라우터 (auth / rpc / storage / assets) + 보안 헤더
  auth.js           /auth/v1 (Google authorize·callback, signup, token, user, recover, verify, logout)
  context.js        로그인 사용자 → 팀원/권한 해석
  rpc/records.js    업무 기록, 이력, 요약→태스크 연결, 회의록 후속 태스크, 일괄 등록/수정
  rpc/workspace.js  스냅샷, 팀원/파트, 설정, 마일스톤, 가입 승인, 전체 백업
  rpc/scrum.js      데일리 스크럼, 안건/이슈, 운영 설정, 이력
  rpc/finance.js    예산·지급 회차·구매 신청/승인/정산·증빙·구독·회계 권한
  rpc/home.js       팀원 홈 한 번에 (gs_home: 내 열린 업무·요청·알림·오늘 체크인·AI 제안)
  rpc/suggestions.js AI 제안함 (정체 감지·회의 후속 업무·체크인 정리, 적용·넘기기·그만 보기)
  rpc/goals.js      스쿼드 목표 (V3.1 스타트업 프리셋: 목표 한 줄·핵심 지표, 태스크 연결)
  rpc/recognition.js 칭찬 카드·배지 (규칙 기반 배지, 하루 3장 칭찬 카드)
  rpc/rewards.js     성과 보상 (기여 지분 자동 점수 + 관리자 조정·확정, 분배 예상액, 팀 합계, 보너스 단계, 베스팅)
  rpc/perks.js       혜택 포인트 (칭찬·배지 → 포인트, 혜택 신청·승인)
  rpc/push.js        웹 푸시 설정·테스트, 아침 마감 알림 (발송·암호화는 src/push.js)
  rpc/share.js      투자자 업데이트 공유 링크 (gs_share_links, 로그인 없는 읽기 전용 /share/<토큰>)
  rpc/ai.js         AI 보조 (KRAFTON Raon → Workers AI 대비: 회의 후속 업무 제안, 주간 요약 초안, 펄스 핵심 변화)
migrations/0001_init.sql, 0002_v2_setup.sql (설정·근거 정책), 0003_google_login.sql (Google 계정 연결), 0004_ai_suggestions.sql (AI 제안함), 0005_leads_dri.sql (파트 리드), 0006_preset.sql (팀 유형 프리셋), 0007_runway.sql (런웨이), 0008_goals.sql (스쿼드 목표), 0009_share_links.sql (투자자 업데이트 공유 링크), 0010_recognition.sql (칭찬 카드·배지), 0011_rewards.sql (성과 보상), 0012_themes.sql (디자인 템플릿), 0013_incentives.sql (혜택 포인트·보너스 단계·베스팅), 0014_push.sql (웹 푸시), 0015_platform.sql (플랫폼: 워크스페이스 목록·소속, D1 전용), 0016_billing.sql (Polar 구독·웹훅 기록, D1 전용), 0017_products.sql (제품 단계·AI 시장 피드백·결정을 마친 주제), 0018_presentations.sql (발표 자료), 0019_opportunities.sql (글로벌 해커톤 피드, D1 전용), 0020_opportunity_tracks.sql (팀 지원 현황), 0021_imports.sql (다른 도구에서 가져오기 기록), 0022_launch.sql (런치 키트 문서·투자자·발송 기록), 0023_lang.sql (기기별 알림 언어·공유 페이지 언어), 0024_my_record.sql (내 기록 내보내기 정책·기록), 0025_verify.sql (검증 링크), 0026_reflections.sql (개인 회고), 0027_archive.sql (프로젝트 종료·보관, D1 전용)
web/src/            UI 소스 (빌드: npm run build)
scripts/build-web.mjs  web/src → public/app.js 빌드·검사
scripts/i18n-*.mjs  UI 문자열 추출·필터·영어 사전 빌드 (i18n/en.json → web/src/02-i18n-en.js)
public/             정적 자산 (app.js는 빌드 결과물)
tests/e2e.mjs       supabase-js로 전체 흐름 검증 (단일 팀 모드)
tests/tenancy.mjs   멀티 테넌시: 워크스페이스 생성·초대·격리·공유 링크·영수증·관리자 콘솔 (PLATFORM_ADMINS=root@example.com)
tests/product.mjs   AI 설정 도우미·제품 피드백·결정을 마친 주제·발표 자료·글로벌 해커톤 (모의 AI·Devpost: RAON_API_KEY=test, RAON_BASE_URL=http://127.0.0.1:8798/v1, DEVPOST_API_URL=http://127.0.0.1:8797/api/hackathons)
tests/launch.mjs    런치 키트: 문서 초안·AI 다듬기·투자자 개별 발송·수신 거부 (모의 메일·AI: RESEND_API_KEY=test, MAIL_FROM, MAIL_API_URL=http://127.0.0.1:8795/emails, RAON_*)
tests/myrecord.mjs  내 기록: 목록·개인 제외·회의록 정책·이름 숨김·내보내기 기록·참조 번호/해시·검증 페이지·팀 확인·해지 ·회고(주간·마일스톤 사례, 모의 AI) (RAON_API_KEY=test, RAON_BASE_URL=http://127.0.0.1:8798/v1; MULTI=1이면 TENANCY=multi 워커에서 DO 워크스페이스로)
tests/import.mjs    다른 도구에서 가져오기: 파일 분석·생성·재가져오기·되돌리기·GitHub 연결 (모의 API: IMPORT_API_BASE=http://127.0.0.1:8796)
tests/billing.mjs   Polar 결제: 체크아웃·웹훅 서명·요금제별 기능·좌석 동기화·읽기 전용·관리자 콘솔 (모의 Polar 서버, POLAR_* 테스트 값 필요)
tests/release-check.mjs  버전·변경 이력·APP_VERSION 일치 검사
public/changelog.json    변경 이력과 로드맵 (업데이트 알림 데이터)
public/theme-boot.js     첫 화면 전에 마지막 디자인 템플릿 적용 (깜빡임 방지)
public/index.html, landing.css, landing.js  Sysnal Pulse 소개 페이지 (영어 기본, 한국어 전환; 예전 앱 링크 /#… → /app/#… 자동 이동)
src/platform.js     워크스페이스 라우팅·생성·관리자 콘솔 (gs_platform)
src/opportunities.js 글로벌 해커톤 피드(Devpost)·프로그램 카탈로그, 매일 cron 동기화
src/billing.js      Polar 결제: 요금제·기능 권한·체크아웃·고객 포털·좌석 동기화·웹훅
src/workspace-do.js 워크스페이스별 Durable Object (SQLite) — src/api.js 핸들러를 그대로 실행
src/sqlite-d1.js    Durable Object SQLite를 D1 API처럼 쓰는 어댑터
src/api.js          RPC 목록과 /rest·/storage 핸들러 (D1 기존 팀 + Durable Object 공용)
public/app/index.html    앱 셸 (/app/). 서비스 워커는 푸시 구독 유지를 위해 /sw.js(scope /)에 두고 /app/ 요청만 처리
docs/PRD-v2.md      V2 요구사항
docs/PRD-v5.md      v5 제안: 개인 기록(My record)·검증 가능한 내보내기·프로젝트 종료 아카이브 (아직 구현 전)
docs/legacy/        원본 Supabase 스키마 초안과 DB 설계 문서 (참고용)
```

## 프런트엔드 변경 사항 (`public/`)

- `app.js`: 접속 주소를 `location.origin`으로 변경(Supabase 프로젝트 URL·키 제거)
- `app.js`: 예산 배정 설정 화면에 **총 지원 예정액** 입력란 추가(원본에는 입력 UI가 없었음)
- V2: 예제 브랜드(프로젝트명·팀명·로고)를 제거하고 팀 이름 모노그램을 사용. 번들의 한글 문자열을 이스케이프 없이 읽을 수 있게 풀었습니다.

V3 준비 단계에서 번들의 앱 코드를 `web/src`로 되살리고 esbuild 빌드로 바꿨습니다. (위 "프런트엔드 개발" 참고)

## 알려진 제한

- 스냅샷 RPC는 전체 기록을 읽어 반환합니다(원본 앱과 동일한 방식). 팀 규모의 데이터에는 충분하지만, 기록이 수만 건 이상으로 늘면 기간별 조회로 나누는 것이 좋습니다.
- 메일을 설정하지 않으면 비밀번호 재설정은 불가능합니다.
- 원본 앱의 로컬 데모 로그인(`fixture`) 모드는 지원하지 않습니다.
