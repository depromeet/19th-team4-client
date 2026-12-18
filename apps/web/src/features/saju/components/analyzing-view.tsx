import type { ReactNode } from 'react';

import { BackButton } from '@/shared/components/back-button';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { Stone } from '@/shared/components/ui/stone';

import { Sparkles } from '@/shared/components/ui/sparkles';

/** 사주 분석 로딩 화면의 틀. 원석과 반짝이는 정적으로 그리고, 안내 문구는 children 으로 받는다. */
export function AnalyzingView({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col">
      <ScreenHeader left={<BackButton fallback="/" />} />
      {/* Figma `image`(사주 분석 중): 280px 영역 가운데 원석 */}
      <div className="relative -mx-6 flex h-70 items-center justify-center">
        <Sparkles />
        <Stone type="gem" className="w-57 motion-safe:animate-pulse" />
      </div>
      {children}
    </main>
  );
}

export function AnalyzingTitle({ children }: { children: ReactNode }) {
  return <h1 className="mb-6 text-headline whitespace-pre-line">{children}</h1>;
}
