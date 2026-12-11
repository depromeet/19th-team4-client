/**
 * 실제 백엔드로 보내는 API 경로. (나머지는 아직 백엔드에 없어 MSW 목이 응답한다)
 * - 브라우저는 같은 출처로 요청하고, Next 리라이트가 NEXT_PUBLIC_API_PROXY_TARGET 으로 넘긴다.
 *   (백엔드 CORS 가 자격 증명(credentials)을 허용하지 않아 직접 호출할 수 없다)
 * - next.config.ts 에서도 가져오므로 다른 모듈을 import 하지 않는다.
 */
export const API_PROXY_TARGET = process.env.NEXT_PUBLIC_API_PROXY_TARGET || undefined;

/** 접두어 경로. 하위 경로까지 함께 보낸다. */
export const PROXIED_API_PATHS = ['/saju/analyses'] as const;
