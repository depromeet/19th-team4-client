'use client';

import { ApiError } from '@moun/api';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { catchError, type ErrorInfo } from 'next/error';
import Link from 'next/link';
import { type ReactNode, Suspense, use } from 'react';
import { browser } from 'react-dom';

import { restoreSession } from '@/shared/apis/backend-auth';
import { apiReady } from '@/shared/apis/mocking';
import { StateMessage, StateMessageButton } from '@/shared/components/state-message';

function BrowserOnly({ children }: { children: ReactNode }) {
  // 서버(프리렌더)에서는 fallback 을 그린다.
  use(browser('브라우저 상태(초안·URL)를 읽는 영역입니다.'));
  return children;
}

function SessionReady({ children }: { children: ReactNode }) {
  // 앱(WebView)이면 보관한 로그인 토큰을 가져온 뒤 요청한다.
  use(restoreSession());
  return children;
}

function ApiReady({ children }: { children: ReactNode }) {
  // API 목(MSW 워커)이 준비된 뒤 데이터를 요청한다.
  use(apiReady());
  return children;
}

/**
 * 브라우저에서만 그리는 영역의 경계 (sessionStorage 초안 등). API 를 기다리지 않는다.
 * fallback 은 정적 셸에 들어간다.
 */
export function BrowserBoundary({
  fallback,
  children,
}: {
  fallback: ReactNode;
  children: ReactNode;
}) {
  return (
    <Suspense fallback={fallback}>
      <BrowserOnly>{children}</BrowserOnly>
    </Suspense>
  );
}

export function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : '잠시 후 다시 시도해 주세요.';
}

const QueryErrorBoundary = catchError(function QueryErrorFallback(
  { onRetry }: { onRetry: () => void },
  { error, reset }: ErrorInfo,
) {
  // 세션이 없거나 만료되면 다시 시도해도 같으므로 처음으로 안내한다.
  if (error instanceof ApiError && error.status === 401) {
    return (
      <StateMessage
        role="alert"
        title="로그인이 필요해요"
        description={errorMessage(error)}
        action={
          <Link href="/" className="text-body-md-strong text-accent-cyan underline">
            처음으로
          </Link>
        }
      />
    );
  }
  return (
    <StateMessage
      role="alert"
      title="불러오지 못했어요"
      description={errorMessage(error)}
      action={
        <StateMessageButton
          onClick={() => {
            onRetry();
            reset();
          }}
        >
          다시 시도
        </StateMessageButton>
      }
    />
  );
});

type ClientBoundaryProps = {
  fallback: ReactNode;
  children: ReactNode;
};

export function ClientBoundary({ fallback, children }: ClientBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <QueryErrorBoundary onRetry={reset}>
          <BrowserBoundary fallback={fallback}>
            <ApiReady>
              <SessionReady>{children}</SessionReady>
            </ApiReady>
          </BrowserBoundary>
        </QueryErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
