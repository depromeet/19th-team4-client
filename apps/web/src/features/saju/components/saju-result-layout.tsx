import type { ReactNode } from 'react';

import { ClientBoundary, ServerErrorState } from '@/shared/components/client-boundary';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';
import shellStyles from '@/shared/components/layout/mobile-shell.module.css';
import { ScreenHeader } from '@/shared/components/layout/screen-header';

import { SajuResultSkeleton } from './saju-result-skeleton';

/** 사주 결과와 다시 보기가 함께 쓰는 화면 틀 */
export function SajuResultLayout({ close, children }: { close: ReactNode; children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col">
      {/* Figma 07 Background(C 잔잔)는 첫 화면 높이에만 깔리고, 아래는 배경색으로 이어진다. */}
      <div aria-hidden className={shellStyles.background}>
        <div className="relative h-dvh">
          <ShellBloom variant="calm" />
        </div>
      </div>
      {/* 닫기 Top Bar 는 스크롤과 오류 상태에서도 위에 고정한다. */}
      <div className="fixed inset-x-0 top-0 z-20 mx-auto max-w-120 px-6 pt-[env(safe-area-inset-top)]">
        <ScreenHeader right={close} />
      </div>
      <ClientBoundary fallback={<SajuResultSkeleton />} errorFallback={ServerErrorState}>
        {children}
      </ClientBoundary>
    </main>
  );
}
