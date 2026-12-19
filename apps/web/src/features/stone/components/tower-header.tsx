'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import type { HomeResponse } from '@moun/api/server';
import { IconButton } from '@/shared/components/ui/icon-button';
import { Skeleton } from '@/shared/components/ui/skeleton';

const subscribeNothing = () => () => {};

function formatToday() {
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(new Date());
}

type Props = {
  recordOpen?: boolean;
  home?: HomeResponse;
  previewWish?: string;
  homeState?: 'pending' | 'error';
  fortune?: string;
  /** 운세를 받는 중이면 실패 문구 대신 자리만 보여준다. */
  fortunePending?: boolean;
};

export function TowerHeader({
  home,
  previewWish,
  homeState,
  fortune,
  fortunePending,
  recordOpen,
}: Props) {
  // 프리렌더에는 날짜를 넣지 않고 브라우저에서만 읽는다.
  const today = useSyncExternalStore(subscribeNothing, formatToday, () => '');

  return (
    <>
      <header className="-mx-2 flex h-14 items-center justify-between gap-2 [@media(max-height:640px)]:h-12">
        <div className="flex items-center gap-1.5 overflow-hidden whitespace-nowrap">
          {homeState === 'pending' ? (
            <Skeleton className="my-1 w-40" />
          ) : (
            <h1 className="truncate text-title-md">
              {home?.wish.content ??
                previewWish ??
                (homeState === 'error' ? '돌탑을 불러오지 못했어요' : '올해 안에 최종 합격하기')}
            </h1>
          )}
          <span className="shrink-0 text-body-lg text-label-assistive">
            {homeState ? '' : `${home?.wish.dayCount ?? 12}일째`}
          </span>
        </div>
        <div className="-mr-2.5 flex shrink-0 items-center" inert={recordOpen}>
          <IconButton icon="bell" aria-label="알림" className="bg-transparent" />
          <IconButton icon="mypage" aria-label="마이페이지" className="bg-transparent" />
        </div>
      </header>
      <Link
        href="/fortune/today"
        inert={recordOpen}
        className={`-mx-2 flex h-[104px] items-center justify-between motion-safe:transition-opacity motion-safe:duration-200 motion-safe:ease-[ease] [@media(max-height:640px)]:h-11 ${recordOpen ? 'opacity-0' : ''}`}
      >
        <div className="min-w-0 [@media(max-height:640px)]:flex [@media(max-height:640px)]:items-center [@media(max-height:640px)]:gap-2">
          <p className="min-h-5 shrink-0 text-body-md text-label-alternative">{today}</p>
          {fortunePending ? (
            <div
              role="status"
              aria-label="오늘의 운세를 불러오는 중"
              className="mt-2 flex h-7 min-w-0 items-center [@media(max-height:640px)]:mt-0"
            >
              <Skeleton className="h-5 w-52" />
            </div>
          ) : (
            <p className="mt-2 text-title-lg [@media(max-height:640px)]:mt-0 [@media(max-height:640px)]:truncate [@media(max-height:640px)]:text-body-lg">
              {fortune ??
                (home || homeState ? '오늘의 운세를 불러오지 못했어요' : '준비한 만큼 돌아오는 날')}
            </p>
          )}
        </div>
        <span
          aria-hidden
          className="size-5 shrink-0 bg-label-alternative"
          style={{ mask: 'url(/images/stone/chevron.svg) center / contain no-repeat' }}
        />
      </Link>
    </>
  );
}
