/**
 * 백엔드가 준비되기 전에는 브라우저의 MSW 워커가 API 에 응답한다.
 * - 프로덕션 빌드: NEXT_PUBLIC_API_MOCKING=enabled 일 때만 켠다. (설정 누락이 가짜 응답으로 가려지지 않게)
 * - 개발: 기본으로 켠다. NEXT_PUBLIC_API_MOCKING=disabled 로 끌 수 있다.
 */
import { API_PROXY_TARGET, PROXIED_API_PATHS } from './proxy';

const flag = process.env.NEXT_PUBLIC_API_MOCKING;
const isApiMockingEnabled =
  flag === 'enabled' || (process.env.NODE_ENV !== 'production' && flag !== 'disabled');

let ready: Promise<void> | undefined;

/** 워커가 요청을 가로챌 준비가 되면 풀리는 Promise. 브라우저에서만 호출한다. 실패하면 다음 호출에서 다시 시도한다. */
export function apiReady(): Promise<void> {
  ready ??= isApiMockingEnabled
    ? Promise.all([import('@moun/api/mocks/browser'), import('msw')])
        .then(async ([{ worker }, { http, passthrough }]) => {
          await worker.start({ onUnhandledFrame: 'bypass', quiet: true });
          if (!API_PROXY_TARGET) return;
          // 먼저 등록된 런타임 핸들러가 우선한다: 실제 백엔드 경로는 가로채지 않는다.
          worker.use(
            ...PROXIED_API_PATHS.flatMap((path) => [
              http.all(path, () => passthrough()),
              http.all(`${path}/*`, () => passthrough()),
            ]),
          );
        })
        .then(
          () => undefined,
          (error: unknown) => {
            ready = undefined;
            throw error;
          },
        )
    : Promise.resolve();
  return ready;
}
