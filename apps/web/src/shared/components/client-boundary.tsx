'use client';

import { ApiError } from '@moun/api';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { catchError, type ErrorInfo } from 'next/error';
import Link from 'next/link';
import { type ComponentType, type ReactNode, Suspense, use } from 'react';
import { browser } from 'react-dom';

import { apiReady } from '@/shared/apis/mocking';
import { StateMessage, StateMessageButton } from '@/shared/components/state-message';

function BrowserOnly({ children }: { children: ReactNode }) {
  // 서버(프리렌더)에서는 fallback 을 그린다.
  use(browser('브라우저 상태(초안·URL)를 읽는 영역입니다.'));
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

type ErrorFallbackProps = { error: unknown; reset: () => void };

const QueryErrorBoundary = catchError(function QueryErrorFallback(
  {
    onRetry,
    errorFallback: ErrorFallback,
  }: { onRetry: () => void; errorFallback?: ComponentType<ErrorFallbackProps> },
  { error, reset }: ErrorInfo,
) {
  const retry = () => {
    onRetry();
    reset();
  };
  // 세션이 없거나 만료되면 다시 시도해도 같으므로 처음으로 안내한다.
  if (error instanceof ApiError && error.status === 401) {
    return (
      <StateMessage
        role="alert"
        title="로그인이 필요해요"
        description={errorMessage(error)}
        action={
          <Link href="/" className="text-body-md-strong text-accent-normal underline">
            처음으로
          </Link>
        }
      />
    );
  }
  if (ErrorFallback) return <ErrorFallback error={error} reset={retry} />;
  return (
    <StateMessage
      role="alert"
      title="불러오지 못했어요"
      description={errorMessage(error)}
      action={<StateMessageButton onClick={retry}>다시 시도</StateMessageButton>}
    />
  );
});

type ClientBoundaryProps = {
  fallback: ReactNode;
  /** 화면 전용 실패 상태. 없으면 공통 오류 안내를 보여준다. (로그인 만료는 항상 공통 안내) */
  errorFallback?: ComponentType<ErrorFallbackProps>;
  children: ReactNode;
};

export function ClientBoundary({ fallback, errorFallback, children }: ClientBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <QueryErrorBoundary onRetry={reset} errorFallback={errorFallback}>
          <BrowserBoundary fallback={fallback}>
            <ApiReady>{children}</ApiReady>
          </BrowserBoundary>
        </QueryErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
