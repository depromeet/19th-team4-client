# AGENTS.md

Next.js(App Router) 웹(`apps/web`)과 Expo 앱(`apps/mobile`)을 함께 관리하는 pnpm 모노레포입니다. 구조와 규칙의 상세는 [README.md](./README.md)를 따릅니다.

## 명령

- 패키지 매니저는 pnpm 입니다. (`package.json` 의 `packageManager` 버전, Node 22)
- 검증: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm format:check`
- 특정 패키지만: `pnpm --filter <web|mobile|@moun/...> <script>`
- 앱(Expo) 의존성 추가는 `apps/mobile` 에서 `npx expo install <package>` 를 사용합니다.

## 코드 배치

- 라우트 파일(`src/app`)에는 페이지/레이아웃/라우트 핸들러만 두고, 화면은 feature 의 container 를 렌더링만 합니다.
- 특정 기능 전용 코드는 `src/features/<feature>` 아래(`components`·`containers`·`hooks`·`utils` …)에 두고, feature 간에는 서로 import 하지 않습니다. (ESLint `import/no-restricted-paths` 로 강제)
- 여러 feature 가 함께 쓰는 코드는 `src/shared` 로, 웹과 앱이 함께 쓰는 순수 로직·타입은 `packages/shared` 로 옮깁니다.
- `components` 는 props 만 받는 표현 컴포넌트, `containers` 는 데이터(쿼리·뮤테이션)를 연결해 화면을 조립하는 컴포넌트입니다.
- 파일·폴더 이름은 kebab-case 로 씁니다. (`README.md`·`AGENTS.md` 같은 관례 파일과 생성 파일은 예외)
- API 클라이언트·타입·MSW 목은 `packages/api` 를 사용합니다. `openapi.yaml` 을 고친 뒤 `pnpm --filter @moun/api codegen` 으로 다시 생성하고, `src/__generated__` 는 직접 고치지 않습니다.
- 공통 의존성 버전은 `pnpm-workspace.yaml` 의 `catalog` 에서 관리합니다.

## 에이전트 설정

- 스킬 원본은 `.agents/skills/` 이며 `skills` CLI 와 `skills-lock.json` 으로 관리합니다. 직접 수정하지 않습니다.
- MCP 서버 원본은 `.agents/mcp.json` 입니다. 서버를 바꿀 때는 `.codex/config.toml` 도 함께 수정합니다.
