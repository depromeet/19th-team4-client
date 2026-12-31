'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { LazyMotion, MotionConfig } from 'motion/react';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { lazy, type ReactNode, Suspense, useEffect } from 'react';

import { getQueryClient } from '@/shared/apis/query-client';
import { BridgeListener } from '@/shared/bridge/bridge-listener';
import { clearFlowDraft } from '@/shared/stores/flow-draft';

const loadMotionFeatures = () =>
  import('@/shared/utils/motion-features').then((mod) => mod.default);

const ReactQueryDevtools =
  process.env.NODE_ENV === 'development'
    ? lazy(() =>
        import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })),
      )
    : () => null;

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    try {
      if (document.cookie.split('; ').includes('moun-withdrawn=1')) {
        clearFlowDraft();
        document.cookie = 'moun-withdrawn=; Path=/; Max-Age=0';
      }
      // 쿠키 전환 전에 열려 있던 탭의 인증 정보를 제거한다.
      for (const key of ['auth-tokens', 'kakao-oauth-state', 'onboarding-status'])
        sessionStorage.removeItem(key);
    } catch {
      // 저장소가 차단된 환경에서도 쿠키 로그인은 가능하다.
    }
  }, []);
  return (
    <QueryClientProvider client={getQueryClient()}>
      {/* m.* 만 쓰고 기능은 첫 화면 뒤에 불러온다. 동작 줄이기 설정을 따른다. */}
      <MotionConfig reducedMotion="user">
        <LazyMotion features={loadMotionFeatures} strict>
          <NuqsAdapter>{children}</NuqsAdapter>
        </LazyMotion>
      </MotionConfig>
      <BridgeListener />
      <Suspense>
        <ReactQueryDevtools buttonPosition="bottom-right" />
      </Suspense>
    </QueryClientProvider>
  );
}
