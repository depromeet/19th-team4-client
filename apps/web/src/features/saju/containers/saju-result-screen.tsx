import { Suspense } from 'react';

import { ClientBoundary, ServerErrorState } from '@/shared/components/client-boundary';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';
import shellStyles from '@/shared/components/layout/mobile-shell.module.css';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { IconLink } from '@/shared/components/ui/icon-button';
import { ReportExitTransition } from '@/shared/components/wish-transition';

import { SajuResultSkeleton } from '../components/saju-result-skeleton';
import { SajuResultContainer } from './saju-result-container';

type Props = { params: Promise<{ id: string }> };

async function CloseResult({ params }: Props) {
  const { id } = await params;
  return <IconLink icon="close" href={id === 'me' ? '/my' : '/'} aria-label="결과 닫기" />;
}

/** 07 사주 결과 */
export function SajuResultScreen({ params }: Props) {
  return (
    <ReportExitTransition>
      <main className="flex flex-1 flex-col">
        {/* 배경은 첫 화면 높이까지만 표시한다. */}
        <div aria-hidden className={shellStyles.background}>
          <div className="relative h-dvh">
            <ShellBloom variant="calm" />
          </div>
        </div>
        <div className="fixed inset-x-0 top-0 z-20 mx-auto max-w-120 px-6 pt-[env(safe-area-inset-top)]">
          <ScreenHeader
            right={
              <Suspense>
                <CloseResult params={params} />
              </Suspense>
            }
          />
        </div>
        <ClientBoundary fallback={<SajuResultSkeleton />} errorFallback={ServerErrorState}>
          <SajuResultContainer params={params} />
        </ClientBoundary>
      </main>
    </ReportExitTransition>
  );
}
