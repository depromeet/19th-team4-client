export type NavigationDecision = 'allow' | 'external' | 'block';

// 카카오 로그인 중에 거치는 도메인
const LOGIN_HOST_SUFFIXES = ['kakao.com', 'kakaocdn.net', 'daum.net'];
// 외부 앱으로 넘기는 스킴 (카카오톡 앱 로그인 포함)
const EXTERNAL_SCHEMES = ['mailto:', 'tel:', 'kakaotalk:'];

/** "https://host:3000/path" 에서 "https://host:3000" 을 뽑는다. http(s) 가 아니면 null. */
export function getOrigin(url: string): string | null {
  return /^https?:\/\/[^/?#\s]+/i.exec(url)?.[0].toLowerCase() ?? null;
}

function isLoginPage(origin: string): boolean {
  if (!origin.startsWith('https://')) return false;
  const host = origin.slice('https://'.length).replace(/:\d+$/, '');
  return LOGIN_HOST_SUFFIXES.some((suffix) => host === suffix || host.endsWith(`.${suffix}`));
}

/**
 * WebView 가 주소를 열기 전에 어떻게 할지 정한다.
 * - allow: WebView 안에서 연다. (우리 웹, 카카오 로그인)
 * - external: 외부 브라우저·앱으로 넘긴다.
 * - block: 열지 않는다. (javascript:, intent: 등)
 */
export function decideNavigation(params: {
  url: string;
  webOrigin: string;
  isTopFrame: boolean;
}): NavigationDecision {
  const { url, webOrigin, isTopFrame } = params;
  if (!isTopFrame || url === 'about:blank') return 'allow';

  const origin = getOrigin(url);
  if (origin === null) {
    return EXTERNAL_SCHEMES.some((scheme) => url.toLowerCase().startsWith(scheme))
      ? 'external'
      : 'block';
  }
  if (origin === webOrigin.toLowerCase() || isLoginPage(origin)) return 'allow';
  return 'external';
}
