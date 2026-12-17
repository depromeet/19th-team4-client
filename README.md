# 19th-team4-client

Next.js(App Router) 웹과 React Native(Expo) 앱을 함께 관리하는 pnpm 모노레포입니다.

## 기술 스택

| 영역        | 웹 (`apps/web`)                   | 앱 (`apps/mobile`)                   |
| ----------- | --------------------------------- | ------------------------------------ |
| 프레임워크  | Next.js 16 (App Router)           | Expo SDK 58 + Expo Router            |
| 스타일링    | Tailwind CSS v4                   | NativeWind v5 (RC) + Tailwind CSS v4 |
| 단위 테스트 | Vitest + Testing Library (jsdom)  | Vitest (순수 로직 전용)              |
| E2E 테스트  | Playwright                        | -                                    |
| 린트/포맷   | ESLint 9 (flat config) + Prettier | ESLint 9 (flat config) + Prettier    |

## 디렉토리 구조

```
.
├─ apps
│  ├─ web                     # Next.js
│  │  ├─ e2e                  # Playwright 테스트
│  │  └─ src
│  │     ├─ app               # 라우트 (페이지/레이아웃만 둡니다)
│  │     ├─ shared            # 여러 feature 에서 쓰는 공용 코드
│  │     │  ├─ components
│  │     │  ├─ containers
│  │     │  ├─ hooks
│  │     │  └─ utils
│  │     └─ features
│  │        └─ <feature>      # 함께 수정되는 코드를 기능 단위로 묶습니다
│  │           ├─ components  # props 만 받는 표현 컴포넌트
│  │           ├─ containers  # 데이터를 연결해 화면을 조립
│  │           ├─ hooks
│  │           └─ utils
│  └─ mobile                  # Expo (src 구조는 web 과 동일)
└─ packages
   ├─ eslint-config           # @moun/eslint-config  (base / next / expo)
   ├─ typescript-config       # @moun/typescript-config
   ├─ api                     # @moun/api (OpenAPI → orval 로 만든 react-query 훅·타입·MSW 목)
   ├─ tailwind-config         # @moun/tailwind-config (웹/앱 공용 디자인 토큰 theme.css)
   └─ shared                  # @moun/shared (플랫폼 무관 utils / types)
```

`src` 구조는 [Frontend Fundamentals - 함께 수정되는 파일을 같은 디렉토리에 두기](https://frontend-fundamentals.com/code-quality/code/examples/code-directory.html)를 따릅니다.

- 특정 기능에서만 쓰는 코드는 `features/<feature>` 아래에 둡니다.
- 한 feature 에서 다른 feature 의 코드를 import 하지 않습니다(ESLint 로 검사). 여러 feature 가 함께 쓰게 되면 `shared` 로 옮깁니다.
- 웹과 앱이 함께 쓰는 순수 로직이나 타입은 `packages/shared` 에 둡니다.

## 시작하기

```bash
corepack enable          # package.json 의 packageManager(pnpm) 사용
pnpm install

pnpm dev:web             # http://localhost:3000
pnpm dev:mobile          # Expo 개발 서버
```

## 주요 스크립트 (루트)

| 명령                | 설명                                      |
| ------------------- | ----------------------------------------- |
| `pnpm lint`         | 전체 ESLint                               |
| `pnpm lint:fix`     | 전체 ESLint 자동 수정                     |
| `pnpm typecheck`    | 전체 타입 검사                            |
| `pnpm test`         | 전체 Vitest                               |
| `pnpm test:e2e`     | 웹 Playwright E2E                         |
| `pnpm format`       | Prettier 포맷 (Tailwind 클래스 정렬 포함) |
| `pnpm format:check` | Prettier 포맷 검사                        |

특정 패키지에서만 실행하려면 `pnpm --filter <name> <script>` 를 사용합니다. (예: `pnpm --filter mobile test`)

Playwright 를 처음 실행하기 전에 브라우저를 설치해야 합니다.

```bash
pnpm --filter web exec playwright install
```

## 의존성 관리

- 공통 버전(React, TypeScript, ESLint, Vitest, Tailwind 등)은 `pnpm-workspace.yaml` 의 `catalog` 에서 관리하고, 각 `package.json` 에서는 `"catalog:"` 로 참조합니다.
- 앱(Expo)에 패키지를 추가할 때는 SDK 호환 버전을 받기 위해 `apps/mobile` 에서 `npx expo install <package>` 를 사용합니다.
- `packages/shared` 는 빌드 없이 TS 소스를 그대로 export 합니다. 웹은 `next.config.ts` 의 `transpilePackages` 로, 앱은 Metro 가 직접 변환합니다.

## API (`packages/api`)

백엔드 구현 전이라 프론트엔드가 `packages/api/openapi.yaml` 에 REST 계약을 먼저 정의하고, [orval](https://orval.dev) 로 react-query 훅·타입·MSW 핸들러를 생성합니다.

```bash
pnpm --filter @moun/api codegen   # openapi.yaml → src/__generated__
```

- 응답 예시(`example`)가 그대로 목 데이터가 되고, 상태가 필요한 API 는 `src/mocks/handlers.ts` 에서 직접 다룹니다. 모든 목 응답은 400–600ms 지연됩니다.
- 공개 사주 분석·결과·추천 소원을 실제 API로 확인할 때는 허용된 Origin(예: `http://localhost:3000`)에서 `NEXT_PUBLIC_SAJU_API_BASE_URL=https://52.78.147.227`, `NEXT_PUBLIC_API_MOCKING=enabled`로 웹을 실행합니다. 공개 사주만 설정한 주소로 보내고 보호 API는 같은 출처의 MSW가 응답합니다. 사주 주소를 비우면 사주도 목으로 동작합니다.
- 웹은 브라우저의 MSW 워커가 응답합니다. 개발 서버는 자동으로 켜고(`NEXT_PUBLIC_API_MOCKING=disabled` 로 끔), 프로덕션 빌드는 `NEXT_PUBLIC_API_MOCKING=enabled` 일 때만 켭니다. Playwright 는 목을 켠 채로 실행합니다.
- 예시 데이터: 사주 결과 `reading-1`, 개운 미션 `mission-1`. 그 밖의 id 는 404 로 응답하고, 목 상태는 탭의 sessionStorage 에 남아 새로고침해도 이어집니다.

## 앱 ↔ 웹 브릿지

규약(타입·파서)은 `packages/shared/src/bridge` 에 있고 웹과 앱이 함께 씁니다. 메시지는 `{ v, type, id?, payload? }` 형태의 JSON 이며, 응답이 필요한 요청만 `id` 를 가집니다.

| 방향    | type                       | 설명                                        |
| ------- | -------------------------- | ------------------------------------------- |
| 웹 → 앱 | `bridge.ready`             | 웹이 메시지를 받을 준비가 됨                |
| 웹 → 앱 | `auth.get` (요청)          | 앱에 보관한 토큰 조회                       |
| 웹 → 앱 | `auth.set` / `auth.clear`  | 로그인 토큰 보관 / 삭제                     |
| 웹 → 앱 | `app.info` (요청)          | 플랫폼·앱 버전 조회                         |
| 웹 → 앱 | `navigation.exit`          | 웹에 돌아갈 화면이 없어 앱이 처리           |
| 웹 → 앱 | `navigation.open-external` | 외부 브라우저·앱으로 열기 (http·mailto·tel) |
| 앱 → 웹 | `response`                 | 요청에 대한 응답                            |
| 앱 → 웹 | `navigation.go`            | 웹 경로로 이동 (딥링크 `mobile:///?path=…`) |
| 앱 → 웹 | `navigation.back`          | Android 하드웨어 뒤로 가기                  |

- 웹은 `shared/bridge/bridge.ts` 의 `postToApp`·`requestApp` 을 씁니다. 브라우저에서는 아무것도 하지 않습니다.
- 토큰이 오가므로 앱은 웹 주소(`EXPO_PUBLIC_WEB_URL`)의 페이지에서 온 메시지만 처리합니다.
- 토큰은 앱의 보안 저장소(`expo-secure-store`)에 보관하고, 웹은 데이터를 요청하기 전에 `sessionStorage` 로 되살립니다.

## 주의 사항

- **NativeWind v5 는 RC 버전**입니다. `nativewind` 와 `react-native-css` 는 서로 짝이 맞는 버전을 정확히 고정해야 합니다.
- `react-native-css` RC 는 `lightningcss@1.33` 과 호환되지 않아 `apps/mobile` 에 `lightningcss@1.30.1` 을 고정했습니다. NativeWind 정식 버전이 나오면 고정을 풀어도 되는지 확인해 주세요.
- `typescript-eslint` 가 TypeScript `<6.1` 까지만, `eslint-plugin-react`·`eslint-plugin-import` 가 ESLint 9 까지만 지원하여 각각 TypeScript 6.0, ESLint 9 를 사용합니다.
- 앱의 Vitest 는 React Native 컴포넌트를 변환하지 못하므로 순수 로직 테스트에만 사용합니다.

## AI 에이전트 설정

Claude Code, Cursor, Codex CLI, pi 가 같은 스킬·MCP·지침을 쓰도록 구성되어 있습니다.

| 대상 | 원본               | 도구별 연결                                                                                       |
| ---- | ------------------ | ------------------------------------------------------------------------------------------------- |
| 지침 | `AGENTS.md`        | `CLAUDE.md` 는 `@AGENTS.md` 로 원본을 불러옵니다.                                                 |
| 스킬 | `.agents/skills/`  | `.claude/skills/*` 는 원본을 가리키는 심링크입니다. 나머지 도구는 원본을 직접 읽습니다.           |
| MCP  | `.agents/mcp.json` | `.mcp.json`, `.cursor/mcp.json`, `.pi/mcp.json` 은 심링크이고 `.codex/config.toml` 은 별도입니다. |

처음 사용할 때 도구마다 한 번씩 승인이 필요합니다.

- Claude Code: 실행 후 `.mcp.json` 서버 승인 프롬프트에서 허용합니다.
- Cursor: 설정의 MCP 목록에서 서버를 켭니다. CLI 는 `cursor-agent mcp enable figma` 를 실행합니다.
- Codex CLI: 프로젝트를 신뢰해야 `.codex/config.toml` 이 적용됩니다.
- pi: 프로젝트를 신뢰해야 하며, `.pi/mcp.json` 은 레포 루트에서 실행할 때만 읽힙니다.

스킬은 [`skills` CLI](https://github.com/vercel-labs/skills)로 관리하고 출처와 버전은 `skills-lock.json` 에 기록됩니다.

```bash
npx skills@1.9.0 add <owner/repo> --skill <name> -a claude-code cursor codex pi -y   # 추가
npx skills@1.9.0 update --project --yes                                              # 업데이트
```

`Update agent skills` 워크플로가 매주 업데이트 PR 을 엽니다. 스킬은 에이전트가 그대로 따르는 지시문이므로 변경 내용을 확인한 뒤 머지합니다.

MCP 서버를 추가하거나 바꿀 때는 `.agents/mcp.json` 과 `.codex/config.toml` 을 함께 수정합니다.
