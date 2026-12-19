import type { ReactNode } from 'react';

import { BackButton } from '@/shared/components/back-button';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { Stone } from '@/shared/components/ui/stone';

import { Sparkles } from '@/shared/components/ui/sparkles';

/** 사주 분석 로딩 화면의 틀. 안내 문구와 상태 화면은 children 으로 받는다. */
export function AnalyzingView({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col">
      <ScreenHeader left={<BackButton fallback="/" />} />
      {children}
    </main>
  );
}

/** 원석과 제목. 지연이나 오프라인 상태에서는 원석 없이 State View만 보인다. */
export function AnalyzingTitle({ children }: { children: ReactNode }) {
  return (
    <>
      {/* Figma `image`(사주 분석 중): Top Bar 와 겹치는 280px 영역이라 헤더 높이(-mt-14)만큼 끌어올린다. */}
      <div className="pointer-events-none relative -mx-6 -mt-14 flex h-70 items-center justify-center">
        <Sparkles />
        <Stone type="gem" className="w-57 motion-safe:animate-pulse" />
      </div>
      <h1 className="mt-7.5 mb-6 text-headline whitespace-pre-line">{children}</h1>
    </>
  );
}
