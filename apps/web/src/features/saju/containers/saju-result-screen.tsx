import type { ReactNode } from 'react';

import { BackButton } from '@/shared/components/back-button';
import { ClientBoundary } from '@/shared/components/client-boundary';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { IconLink } from '@/shared/components/ui/icon-button';
import { ReportExitTransition } from '@/shared/components/wish-transition';

import { MySajuResultContainer, ResultError, SajuResultContainer } from './saju-result-container';

/** 11 사주 결과. 배경은 saju 레이아웃이 그린다. */
export function SajuResultScreen({ params }: { params: Promise<{ id: string }> }) {
  return (
    <ResultLayout close={<IconLink icon="close" href="/" aria-label="결과 닫기" />}>
      <SajuResultContainer params={params} />
    </ResultLayout>
  );
}

/** 마이페이지에서 다시 보는 사주 결과 */
export function MySajuResultScreen() {
  return (
    <ResultLayout close={<BackButton icon="close" fallback="/my" label="결과 닫기" />}>
      <MySajuResultContainer />
    </ResultLayout>
  );
}

function ResultLayout({ close, children }: { close: ReactNode; children: ReactNode }) {
  return (
    <ReportExitTransition>
      {/* 상단 바의 좌우 여백은 결과와 같은 16px 이다. */}
      <main className="flex flex-1 flex-col [&>header]:-mx-2 has-data-result:[&>header]:hidden">
        {/* 불러오는 중이거나 실패했을 때 쓰는 닫기 버튼. 결과가 열리면 결과의 버튼을 쓴다. */}
        <ScreenHeader right={close} />
        <ClientBoundary fallback={null} errorFallback={ResultError}>
          {children}
        </ClientBoundary>
      </main>
    </ReportExitTransition>
  );
}
