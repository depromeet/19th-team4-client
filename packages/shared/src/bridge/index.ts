/**
 * 앱(Expo) ↔ 웹(WebView) 브릿지 규약.
 *
 * - 웹 → 앱: window.ReactNativeWebView.postMessage(JSON 문자열)
 * - 앱 → 웹: window 에 BRIDGE_EVENT CustomEvent 를 발생시킨다. (detail: JSON 문자열)
 * - 모든 메시지는 { v, type, id?, payload? } 형태다. 응답이 필요한 요청만 id 를 가진다.
 * - 버전이 다르거나 형식이 틀린 메시지는 무시한다.
 */
export const BRIDGE_VERSION = 1;
export const BRIDGE_EVENT = 'moun-bridge';

export type AuthTokens = { accessToken: string; refreshToken: string };
export type AppInfo = { platform: 'ios' | 'android'; appVersion: string };

/** 응답을 받는 요청. 앱과 교환할 데이터가 늘면 여기에 추가한다. */
export type BridgeRequests = {
  /** 앱에 저장된 로그인 토큰 */
  'auth.get': AuthTokens | null;
  /** 앱 실행 환경 */
  'app.info': AppInfo;
};
export type BridgeRequestType = keyof BridgeRequests;

export type WebToAppMessage =
  /** 웹이 앱의 메시지를 받을 준비가 됐다 */
  | { type: 'bridge.ready' }
  | { type: BridgeRequestType; id: string }
  /** 로그인 성공 */
  | { type: 'auth.set'; payload: AuthTokens }
  /** 로그아웃·탈퇴 */
  | { type: 'auth.clear' }
  /** 웹에 돌아갈 화면이 없으니 앱이 처리한다 */
  | { type: 'navigation.exit' }
  /** 외부 브라우저·앱으로 연다 */
  | { type: 'navigation.open-external'; payload: { url: string } };

export type AppToWebMessage =
  | { type: 'response'; id: string; payload: BridgeRequests[BridgeRequestType] }
  /** 웹 안의 경로로 이동 (딥링크·알림) */
  | { type: 'navigation.go'; payload: { path: string } }
  /** 뒤로 가기 (Android 하드웨어 버튼) */
  | { type: 'navigation.back' };

/** 웹 안의 경로만 허용한다. (다른 사이트로 보내는 `//host`, `/\host` 차단) */
export function isInternalPath(path: unknown): path is string {
  return typeof path === 'string' && /^\/(?![/\\])/.test(path) && !/[\t\r\n]/.test(path);
}

/** 앱 밖으로 열어도 되는 주소인지 */
export function isExternalUrl(url: unknown): url is string {
  return typeof url === 'string' && /^(https?|mailto|tel):/i.test(url);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isAuthTokens(value: unknown): value is AuthTokens {
  return (
    isRecord(value) &&
    typeof value.accessToken === 'string' &&
    value.accessToken !== '' &&
    typeof value.refreshToken === 'string' &&
    value.refreshToken !== ''
  );
}

export function serializeBridgeMessage(message: WebToAppMessage | AppToWebMessage): string {
  return JSON.stringify({ v: BRIDGE_VERSION, ...message });
}

function parseEnvelope(raw: unknown): Record<string, unknown> | null {
  if (typeof raw !== 'string') return null;
  try {
    const data: unknown = JSON.parse(raw);
    return isRecord(data) && data.v === BRIDGE_VERSION ? data : null;
  } catch {
    return null;
  }
}

export function parseWebToAppMessage(raw: unknown): WebToAppMessage | null {
  const data = parseEnvelope(raw);
  if (!data) return null;
  const { type, id, payload } = data;
  switch (type) {
    case 'bridge.ready':
    case 'auth.clear':
    case 'navigation.exit':
      return { type };
    case 'auth.get':
    case 'app.info':
      return typeof id === 'string' ? { type, id } : null;
    case 'auth.set':
      return isAuthTokens(payload) ? { type, payload } : null;
    case 'navigation.open-external':
      return isRecord(payload) && isExternalUrl(payload.url)
        ? { type, payload: { url: payload.url } }
        : null;
    default:
      return null;
  }
}

export function parseAppToWebMessage(raw: unknown): AppToWebMessage | null {
  const data = parseEnvelope(raw);
  if (!data) return null;
  const { type, id, payload } = data;
  switch (type) {
    case 'navigation.back':
      return { type };
    case 'navigation.go':
      return isRecord(payload) && isInternalPath(payload.path)
        ? { type, payload: { path: payload.path } }
        : null;
    case 'response':
      return typeof id === 'string'
        ? { type, id, payload: payload as BridgeRequests[BridgeRequestType] }
        : null;
    default:
      return null;
  }
}
