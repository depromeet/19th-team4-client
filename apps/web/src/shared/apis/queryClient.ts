import { ApiError } from '@moun/api';
import { QueryClient } from '@tanstack/react-query';

const MAX_RETRIES = 2;

/** 4xx 는 다시 보내도 결과가 같으므로 재시도하지 않는다. */
function shouldRetry(failureCount: number, error: unknown) {
  if (error instanceof ApiError && error.status < 500) return false;
  return failureCount < MAX_RETRIES;
}

export function createQueryClient() {
  return new QueryClient({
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
}

let browserQueryClient: QueryClient | undefined;

/** 서버 렌더는 요청마다 새로 만들고, 브라우저에서는 하나를 계속 쓴다. */
export function getQueryClient() {
  if (typeof window === 'undefined') return createQueryClient();
  browserQueryClient ??= createQueryClient();
  return browserQueryClient;
}
