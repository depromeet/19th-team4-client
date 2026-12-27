import { ApiError } from '@moun/api';
import { MutationCache, QueryCache, QueryClient, onlineManager } from '@tanstack/react-query';

import { loginPath, protectedPath } from '@/shared/auth/return-path';

/** 4xx 는 다시 보내도 결과가 같으므로 재시도하지 않는다. */
function shouldRetry(failureCount: number, error: unknown) {
  if (error instanceof ApiError && error.status < 500) return false;
  return failureCount < 2;
}

function createQueryClient() {
  let redirecting = false;
  function requireLogin(error: unknown) {
    if (!(error instanceof ApiError && error.status === 401) || typeof window === 'undefined')
      return false;
    const returnTo = protectedPath(new URL(window.location.href));
    if (!returnTo) return false;
    // 토큰 갱신까지 실패한 경우다. 동시에 만료된 요청도 한 번만 이동한다.
    if (!redirecting) {
      redirecting = true;
      window.location.replace(loginPath(returnTo));
    }
    return true;
  }

  const client: QueryClient = new QueryClient({
    mutationCache: new MutationCache({ onError: requireLogin }),
    queryCache: new QueryCache({
      // 세션이 끝났으면(401) 화면에 남은 이전 계정의 데이터를 지워, 로그인 안내가 보이게 한다.
      // (Suspense 쿼리는 캐시가 있으면 백그라운드 실패를 오류로 던지지 않는다.)
      onError: (error, query) => {
        if (requireLogin(error)) return;
        if (error instanceof ApiError && error.status === 401 && query.state.data !== undefined) {
          void client.resetQueries({ queryKey: query.queryKey, exact: true });
        }
      },
    }),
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
