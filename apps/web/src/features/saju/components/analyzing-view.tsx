import type { ReactNode } from 'react';

import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { IconLink } from '@/shared/components/ui/icon-button';

/** 사주 분석 로딩 화면의 틀. 안내 문구와 상태 화면은 children 으로 받는다. */
export function AnalyzingView({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col">
      {/* 로그인을 거쳐 오면 바로 앞 기록이 외부 로그인 화면이라, 마지막 질문으로 바로 보낸다. */}
      <ScreenHeader
        className="-mx-2"
        left={<IconLink icon="back" href="/onboarding?step=birth-time" aria-label="뒤로 가기" />}
      />
      {children}
    </main>
  );
}

/** 제목 (Figma 10: 상단 바 아래 20px, 단계 목록과 24px) */
export function AnalyzingTitle({ children }: { children: ReactNode }) {
  return <h1 className="mt-5 mb-6 text-headline whitespace-pre-line">{children}</h1>;
}
