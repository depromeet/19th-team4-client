'use client';

import type { ReactNode } from 'react';

import { BackButton } from '@/shared/components/back-button';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { cn } from '@/shared/utils/cn';

import { useBackdropScene } from '../hooks/use-backdrop';
import { loadingScene, plainScene } from '../utils/backdrop';

export const ANALYZING_TITLE = '사주를\n읽고 있어요';
/** 글이 사라지는 시간. 아래 duration-400 과 같다. */
export const LEAVE_MS = 400;

/** 사주 분석 로딩 화면의 틀. 안내 문구와 상태 화면은 children 으로 받는다. */
export function AnalyzingView({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col">
      <div className="-mx-1 in-[main:has([data-leaving])]:opacity-0 motion-safe:transition-opacity motion-safe:duration-400">
        <ScreenHeader left={<BackButton fallback="/" />} />
      </div>
      {children}
    </main>
  );
}

/** 10 분석 중. leaving 이면 배경만 남기고 글이 사라진다. */
export function AnalyzingBody({
  title,
  leaving = false,
  children,
}: {
  title: string;
  leaving?: boolean;
  children?: ReactNode;
}) {
  useBackdropScene(loadingScene);
  return (
    <div
      data-leaving={leaving || undefined}
      className={cn(
        'motion-safe:transition-opacity motion-safe:duration-400',
        leaving && 'opacity-0',
      )}
    >
      {/* 움직이는 배경 위에서도 글이 읽히게 위쪽을 배경색으로 덮는다. */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 -z-1 h-140 bg-linear-to-b from-background-normal via-background-normal/95 via-58% to-transparent"
      />
      <h1 className="mt-5 mb-6 text-headline whitespace-pre-line">{title}</h1>
      {children}
    </div>
  );
}

/** 지연이나 연결 끊김 안내 뒤에 까는 배경 */
export function AnalyzingNotice({ children }: { children: ReactNode }) {
  useBackdropScene(plainScene);
  return children;
}
