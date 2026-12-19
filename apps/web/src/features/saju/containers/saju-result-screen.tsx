import { ClientBoundary, ServerErrorState } from '@/shared/components/client-boundary';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';
import shellStyles from '@/shared/components/layout/mobile-shell.module.css';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { IconLink } from '@/shared/components/ui/icon-button';
import { ReportExitTransition } from '@/shared/components/wish-transition';

import { SajuResultSkeleton } from '../components/saju-result-skeleton';
import { SajuResultContainer } from './saju-result-container';

/** 07 사주 결과 */
export function SajuResultScreen({ params }: { params: Promise<{ id: string }> }) {
  return (
    <ReportExitTransition>
      <main className="flex flex-1 flex-col">
        {/* Figma 07 Background(C 잔잔)는 첫 화면 높이에만 깔리고, 아래는 배경색으로 이어진다. */}
        <div aria-hidden className={shellStyles.background}>
          <div className="relative h-dvh">
            <ShellBloom variant="calm" />
          </div>
        </div>
        {/* 닫기 Top Bar 는 스크롤과 오류 상태에서도 위에 고정한다. */}
        <div className="fixed inset-x-0 top-0 z-20 mx-auto max-w-120 px-6 pt-[env(safe-area-inset-top)]">
          <ScreenHeader right={<IconLink icon="close" href="/" aria-label="결과 닫기" />} />
        </div>
        <ClientBoundary fallback={<SajuResultSkeleton />} errorFallback={ServerErrorState}>
          <SajuResultContainer params={params} />
        </ClientBoundary>
      </main>
    </ReportExitTransition>
  );
}
