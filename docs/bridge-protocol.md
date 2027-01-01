# 앱 ↔ 웹 브릿지 통신 규약

Expo 앱(`apps/mobile`)의 WebView 와 그 안의 Next.js 웹(`apps/web`)이 주고받는 메시지 규약입니다. 규약 버전은 **1** 입니다.

타입과 파서의 원본은 [`packages/shared/src/bridge/index.ts`](../packages/shared/src/bridge/index.ts) 입니다. 이 문서와 코드가 다르면 코드가 맞습니다.

## 1. 전송 방식

| 방향    | 방법                                                                                                               |
| ------- | ------------------------------------------------------------------------------------------------------------------ |
| 웹 → 앱 | `window.ReactNativeWebView.postMessage(JSON 문자열)`                                                               |
| 앱 → 웹 | `injectJavaScript` 로 `window` 에 `moun-bridge` `CustomEvent` 를 발생시킵니다. `detail` 에 JSON 문자열을 담습니다. |

`window.ReactNativeWebView` 가 있으면 웹은 앱 안에서 실행 중이라고 판단합니다. 브라우저에서는 브릿지 호출이 아무 일도 하지 않습니다.

## 2. 메시지 형식

```json
{ "v": 1, "type": "navigation.open-external", "payload": { "url": "https://example.com" } }
```

| 필드      | 타입   | 필수          | 설명                        |
| --------- | ------ | ------------- | --------------------------- |
| `v`       | number | 예            | 규약 버전                   |
| `type`    | string | 예            | `영역.동작` 또는 `response` |
| `id`      | string | 요청·응답만   | 요청과 응답을 짝짓는 값     |
| `payload` | object | 메시지에 따라 | 전달할 데이터               |

버전이 다르거나, `type` 을 모르거나, 형식이 틀린 메시지는 **오류 없이 무시**합니다.

## 3. 메시지 목록

### 웹 → 앱

| type                       | 종류 | payload   | 앱의 처리                             |
| -------------------------- | ---- | --------- | ------------------------------------- |
| `bridge.ready`             | 알림 | 없음      | 이때부터 뒤로 가기·딥링크를 웹에 전달 |
| `app.info`                 | 요청 | 없음      | `{ platform, appVersion }` 응답       |
| `navigation.exit`          | 알림 | 없음      | 앱 종료 (Android)                     |
| `navigation.open-external` | 알림 | `{ url }` | 외부 브라우저·앱으로 열기             |

`navigation.open-external` 의 `url` 은 `http`, `https`, `mailto`, `tel` 만 허용합니다.

### 앱 → 웹

| type              | payload     | 웹의 처리                                                                                                 |
| ----------------- | ----------- | --------------------------------------------------------------------------------------------------------- |
| `response`        | 요청별 결과 | 같은 `id` 의 요청을 완료                                                                                  |
| `navigation.go`   | `{ path }`  | `router.push(path)`                                                                                       |
| `navigation.back` | 없음        | 화면이 막으면(`guardBack`) 이동하지 않음. 기록이 있으면 `router.back()`, 없으면 `navigation.exit` 를 보냄 |

`path` 는 `/` 로 시작하는 웹 안의 경로만 허용합니다. `//host`, `/\host`, 탭·줄바꿈이 섞인 값은 무시합니다.

## 4. 요청과 응답

```json
{ "v": 1, "type": "app.info", "id": "3f2b8c1e-9a4d-4e7b-b6f0-2d5c8a1e7f93" }
{ "v": 1, "type": "response", "id": "3f2b8c1e-9a4d-4e7b-b6f0-2d5c8a1e7f93", "payload": { "platform": "ios", "appVersion": "1.0.0" } }
```

- 웹은 `requestApp(type)` 으로 요청합니다.
- **3초** 안에 응답이 없거나 브라우저에서 호출하면 결과는 `null` 입니다.
- 실패를 알리는 메시지는 없습니다. 앱이 처리하지 못하면 웹은 시간 초과로 `null` 을 받습니다.

## 5. 동작 흐름

### 로그인

**로그인에는 브릿지를 쓰지 않습니다.** 웹 서버가 인증을 처리하고 토큰을 HttpOnly 쿠키에 담으므로, 웹의 JavaScript 와 앱은 토큰을 다루지 않습니다.

```mermaid
sequenceDiagram
    participant W as WebView
    participant S as 웹 서버(Next.js)
    participant K as 카카오
    participant B as 백엔드

    W->>S: GET /auth/kakao/login
    S-->>W: 303 (카카오 인가 페이지)
    W->>K: 로그인
    K-->>W: 리다이렉트 (/auth/kakao/callback)
    W->>S: 인가 코드
    S->>B: 로그인 요청
    B-->>S: 토큰
    S-->>W: 303 + HttpOnly 쿠키
    W->>S: API 요청 /api/* (쿠키)
    S->>B: Authorization 헤더로 전달
```

- 쿠키는 WebView 가 보관합니다. 갱신(`/api/auth/refresh`)과 로그아웃(`/api/v1/auth/logout`)도 웹 서버가 처리합니다.
- 로그인 상태로 `/` 를 열면 웹 서버가 `/home` 으로 보냅니다.
- 마이페이지에 진입할 때 액세스 쿠키가 없으면 Proxy가 `/login`으로 보냅니다. `shared/auth/return-path.ts`에 등록된 주소만 로그인 후 복원합니다. 세션 갱신 후에도 401이면 같은 로그인 화면에서 다시 인증합니다.
- 앱이 여는 웹 주소와 각 제공자 콜백의 origin 이 같아야 합니다. 다르면 콜백이 외부 브라우저로 넘어가 WebView 에 로그인되지 않습니다.
- 웹 서버는 API 쓰기 요청의 출처와 세션 쿠키 설정에 `APP_ORIGIN`을 사용합니다. 생략하면 기존 배포와 같이 `NEXT_PUBLIC_KAKAO_REDIRECT_URI`의 origin을 사용합니다. 여러 주소로 서비스할 때는 대표 주소부터 쉼표로 적고, 주소마다 카카오 Redirect URI를 등록합니다. 로그인은 시작한 주소로 돌아옵니다.

### 소셜 로그인 제공자 추가

1. 백엔드 로그인 명세에 추가된 제공자 타입을 `@moun/api`에서 생성합니다.
2. `apps/web/src/features/auth/server/providers/`에서 `createOAuthHandlers`에 인가 주소, 콜백 주소, 응답 파싱을 연결합니다. `app/auth/<provider>/`에서 해당 로그인과 콜백 핸들러를 필요한 HTTP 메서드로 내보냅니다.
3. 앱의 `decide-navigation.ts`에서 제공자 도메인과 외부 앱 이동을 확인합니다. 실제 WebView에서 인증 후 같은 세션으로 돌아오는지 확인합니다.
4. `features/auth/providers.ts`의 `loginProviders`에 버튼과 경로를 등록하면 랜딩, 온보딩, 공통 로그인 화면에 함께 표시됩니다.

### 페이지 이동

| 상황                      | 동작                                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| Android 뒤로 가기 (웹)    | `navigation.back` 전달                                                                   |
| Android 뒤로 가기 (그 외) | 웹이 준비되지 않았거나 외부 페이지면 WebView 기록으로 뒤로 가고, 기록이 없으면 기본 동작 |
| 딥링크 (앱 시작)          | `mobile:///?path=/home` 의 경로를 처음부터 엽니다.                                       |
| 딥링크 (실행 중)          | `navigation.go` 전달. 웹이 준비 전이면 `bridge.ready` 뒤에 보냅니다.                     |

## 6. 보안

- 앱은 웹 주소(`EXPO_PUBLIC_WEB_URL`, 개발 중에는 Next.js 개발 서버)의 페이지에서 온 메시지만 처리합니다. 카카오 로그인 같은 외부 페이지의 메시지는 버립니다.
- 앱이 보내는 메시지는 현재 페이지의 origin 이 웹 주소일 때만 전달합니다.
- 토큰은 브릿지로 주고받지 않습니다. HttpOnly 쿠키에만 둡니다.

## 7. 메시지를 추가하는 방법

1. `packages/shared/src/bridge/index.ts`
   - 요청이면 `BridgeRequests` 에 응답 타입을 추가합니다.
   - 알림이면 `WebToAppMessage` 또는 `AppToWebMessage` 에 추가합니다.
   - `parseWebToAppMessage` / `parseAppToWebMessage` 에 검증을 추가합니다.
2. 받는 쪽을 구현합니다.
   - 앱: `apps/mobile/src/utils/handle-web-message.ts` (필요하면 `BridgeHost` 확장)
   - 웹: `apps/web/src/shared/bridge/bridge-listener.tsx`
3. 테스트와 이 문서를 함께 고칩니다.

웹은 배포 즉시 바뀌지만 설치된 앱은 그대로일 수 있습니다.

- 새 메시지를 추가할 때는 `v` 를 올리지 않습니다. 구버전 앱은 모르는 메시지를 무시하므로, 웹은 요청 결과가 `null` 인 경우를 처리해야 합니다.
- 기존 메시지의 의미나 형식을 깨는 변경은 `v` 를 올립니다. 버전이 다르면 **모든 메시지가 무시**되므로 이전 버전 지원 방법을 먼저 정해야 합니다.

## 8. 관련 코드

| 역할              | 파일                                             |
| ----------------- | ------------------------------------------------ |
| 규약 타입·파서    | `packages/shared/src/bridge/index.ts`            |
| 웹 송수신         | `apps/web/src/shared/bridge/bridge.ts`           |
| 웹 화면 이동 처리 | `apps/web/src/shared/bridge/bridge-listener.tsx` |
| 앱 WebView 연결   | `apps/mobile/src/hooks/use-web-bridge.ts`        |
| 앱 메시지 처리    | `apps/mobile/src/utils/handle-web-message.ts`    |

## 9. 아직 정하지 않은 것

- 앱을 종료한 뒤의 로그인 유지 (토큰 쿠키에 만료 시간이 없어 앱을 다시 열면 로그인이 풀릴 수 있음)
- 푸시 알림 권한과 기기 토큰 전달
- 페이지마다 네이티브 화면을 쌓을지 여부
- 네이티브 소셜 로그인, 공유, 햅틱
