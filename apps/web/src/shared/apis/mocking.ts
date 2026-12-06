/**
 * 백엔드가 없을 때(NEXT_PUBLIC_API_BASE_URL 미지정) 브라우저의 MSW 워커가 API 에 응답한다.
 * NEXT_PUBLIC_API_MOCKING=disabled 로 강제로 끌 수 있다.
 */
export const isApiMockingEnabled =
  process.env.NEXT_PUBLIC_API_MOCKING !== 'disabled' && !process.env.NEXT_PUBLIC_API_BASE_URL;

let ready: Promise<void> | undefined;

/** 워커가 요청을 가로챌 준비가 되면 풀리는 Promise. 브라우저에서만 호출한다. */
export function apiReady(): Promise<void> {
  ready ??= isApiMockingEnabled
    ? import('@moun/api/mocks/browser').then(({ worker }) =>
        worker.start({ onUnhandledFrame: 'bypass', quiet: true }).then(() => undefined),
      )
    : Promise.resolve();
  return ready;
}
