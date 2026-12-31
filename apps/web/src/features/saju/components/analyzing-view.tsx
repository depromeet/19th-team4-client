import type { ReactNode } from 'react';

import { BackButton } from '@/shared/components/back-button';
import { GrainCanvas } from '@/shared/components/grain-canvas';
import { ScreenHeader } from '@/shared/components/layout/screen-header';

/** 사주 분석 로딩 화면의 틀. 안내 문구와 상태 화면은 children 으로 받는다. */
export function AnalyzingView({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col">
      <AnalyzingBackdrop />
      <ScreenHeader left={<BackButton fallback="/" />} />
      {children}
    </main>
  );
}

/** 온보딩 마지막 배경의 덩어리가 글자 아래로 내려와 계속 모양을 바꾼다. 위쪽은 글자가 읽히게 덮는다. */
function AnalyzingBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-1 overflow-hidden bg-background-normal"
    >
      <GrainCanvas stage={4} sink />
      <div className="absolute inset-x-0 top-0 h-140 bg-linear-to-b from-background-normal via-background-normal/95 via-58% to-transparent" />
    </div>
  );
}

export function AnalyzingTitle({ children }: { children: ReactNode }) {
  return <h1 className="mt-5 mb-6 text-headline whitespace-pre-line">{children}</h1>;
}
