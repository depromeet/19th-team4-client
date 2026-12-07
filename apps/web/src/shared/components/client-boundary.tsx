'use client';

import { ApiError } from '@moun/api';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { catchError, type ErrorInfo } from 'next/error';
import { type ReactNode, Suspense, use } from 'react';
import { browser } from 'react-dom';

import { apiReady } from '@/shared/apis/mocking';
import { Button } from '@/shared/components/ui/button';

function BrowserOnly({ children }: { children: ReactNode }) {
  // 서버(프리렌더)에서는 fallback 을 그리고, 브라우저에서 API 목이 준비된 뒤 데이터를 요청한다.
  use(browser('API 데이터는 브라우저에서 불러옵니다.'));
  use(apiReady());
  return children;
}

export function errorMessage(error: unknown) {
  if (error instanceof ApiError && error.detail) return error.detail;
  return '잠시 후 다시 시도해 주세요.';
}

const QueryErrorBoundary = catchError(function QueryErrorFallback(
  { onRetry }: { onRetry: () => void },
  { error, reset }: ErrorInfo,
) {
  return (
    <div
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center"
    >
      <p className="text-base font-semibold">불러오지 못했어요</p>
      <p className="text-sm text-cream/60">{errorMessage(error)}</p>
    <div role="alert" className="flex flex-1 flex-col items-center justify-center gap-4 py-16">
      <p className="text-center text-title-sm">불러오지 못했어요</p>
      <p className="text-center text-body-md text-label-alternative">{errorMessage(error)}</p>
      <Button
        className="w-auto"
        onClick={() => {
          onRetry();
          reset();
        }}
      >
        다시 시도
      </Button>
    </div>
  );
});

/**
 * 클라이언트에서 API 데이터를 불러오는 영역의 경계.
 * - 로딩: fallback 이 정적 셸에 들어가고, 안쪽은 브라우저에서만 렌더링한다.
 * - 오류: 다시 시도를 누르면 실패한 쿼리를 다시 요청한다.
 */
export function ClientBoundary({
  fallback,
  children,
}: {
  fallback: ReactNode;
  children: ReactNode;
}) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <QueryErrorBoundary onRetry={reset}>
          <Suspense fallback={fallback}>
            <BrowserOnly>{children}</BrowserOnly>
          </Suspense>
        </QueryErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
