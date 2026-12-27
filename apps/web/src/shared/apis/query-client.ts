import { ApiError } from '@moun/api';
import {
  MutationCache,
  type Query,
  QueryCache,
  QueryClient,
  onlineManager,
} from '@tanstack/react-query';

import { loginPath, protectedPath } from '@/shared/auth/return-path';

/** 4xx 는 다시 보내도 결과가 같으므로 재시도하지 않는다. */
function shouldRetry(failureCount: number, error: unknown) {
  if (error instanceof ApiError && error.status < 500) return false;
  return failureCount < 2;
}

function createQueryClient() {
  let redirecting = false;
  function handleSessionError(error: unknown, query?: Query<unknown, unknown>) {
    if (!(error instanceof ApiError) || error.status !== 401 || typeof window === 'undefined')
      return;

    const returnTo = protectedPath(new URL(window.location.href));
    if (returnTo) {
      // 보호된 화면에서 여러 요청의 인증이 동시에 만료돼도 한 번만 이동한다.
      if (redirecting) return;
      redirecting = true;
      window.location.replace(loginPath(returnTo));
    } else if (query?.state.data !== undefined) {
      // Suspense 쿼리는 캐시가 있으면 백그라운드 오류를 던지지 않는다.
      void client.resetQueries({ queryKey: query.queryKey, exact: true });
    }
  }

  const client: QueryClient = new QueryClient({
    mutationCache: new MutationCache({ onError: (error) => handleSessionError(error) }),
    queryCache: new QueryCache({ onError: handleSessionError }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: shouldRetry,
        // 웹뷰는 앱 전환마다 focus 이벤트가 와서 불필요한 재요청이 생긴다.
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
  });
  return client;
}

let browserQueryClient: QueryClient | undefined;

/** 서버 렌더는 요청마다 새로 만들고, 브라우저에서는 하나를 계속 쓴다. */
export function getQueryClient() {
  if (typeof window === 'undefined') return createQueryClient();
  if (!browserQueryClient) {
    // onlineManager 는 처음에 온라인으로 시작하므로, 오프라인으로 들어온 경우를 맞춘다
    onlineManager.setOnline(navigator.onLine);
    browserQueryClient = createQueryClient();
  }
  return browserQueryClient;
}
