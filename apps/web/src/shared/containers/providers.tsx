'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { LazyMotion, MotionConfig } from 'motion/react';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { lazy, type ReactNode, Suspense } from 'react';

import '@/shared/apis/backend-auth';
import { getQueryClient } from '@/shared/apis/query-client';
import { BridgeListener } from '@/shared/bridge/bridge-listener';

const loadMotionFeatures = () =>
  import('@/shared/utils/motion-features').then((mod) => mod.default);

const ReactQueryDevtools =
  process.env.NODE_ENV === 'development'
    ? lazy(() =>
        import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })),
      )
    : () => null;

export function Providers({ children }: { children: ReactNode }) {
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
