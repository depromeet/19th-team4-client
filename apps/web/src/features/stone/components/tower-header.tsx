'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import type { HomeResponse } from '@moun/api/server';
import { Icon } from '@/shared/components/ui/icon';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/utils/cn';
import { formatFortuneDate } from '@/shared/utils/format-fortune-date';

const TODAY = new Intl.DateTimeFormat('ko-KR', {
  month: 'long',
  day: 'numeric',
  weekday: 'long',
  timeZone: 'Asia/Seoul',
});
const ACTION_CLASS =
  'grid size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus';

type Props = {
  recordOpen?: boolean;
  home?: HomeResponse;
  previewWish?: string;
  homeState?: 'pending' | 'error';
  fortune?: string;
  /** 운세 응답의 날짜. 없으면(실패) 오늘 날짜를 쓴다. */
  fortuneDate?: string;
  /** 운세를 받는 중이면 실패 문구 대신 자리만 보여준다. */
  fortunePending?: boolean;
};

export function TowerHeader({
  home,
  previewWish,
  homeState,
  fortune,
  fortuneDate,
  fortunePending,
  recordOpen,
}: Props) {
  // 프리렌더에는 날짜를 넣지 않고 브라우저에서만 읽는다.
  const today = useSyncExternalStore(subscribeNothing, formatToday, () => '');

  return (
    <>
      <header className="-mx-2 flex h-14 items-center justify-between gap-2 [@media(max-height:640px)]:h-12">
        <div className="flex items-center gap-1.5 overflow-hidden whitespace-nowrap">
          {homeState ? (
            <Skeleton className="my-1 w-40" />
          ) : (
            <>
              <h1 className="truncate text-title-md">
                {home?.wish.content ?? previewWish ?? '올해 안에 최종 합격하기'}
              </h1>
              <span className="shrink-0 text-body-lg text-label-assistive">
                {home?.wish.dayCount ?? 12}일째
              </span>
            </>
          )}
        </div>
        <div className="-mr-2.5 flex shrink-0 items-center" inert={recordOpen}>
          <button type="button" aria-label="알림" className={ACTION_CLASS}>
            <Icon name="bell" />
          </button>
          <Link href="/my" aria-label="마이페이지" className={ACTION_CLASS}>
            <Icon name="user" />
          </Link>
        </div>
      </header>
      <Link
        href="/fortune/today"
        inert={recordOpen}
        className={cn(
          'flex h-26 items-center justify-between motion-safe:transition-opacity motion-safe:duration-200 motion-safe:ease-[ease] [@media(max-height:640px)]:h-11',
          recordOpen && 'opacity-0',
        )}
      >
        {fortunePending ? (
          // 날짜도 운세와 함께 보여준다. (정적 셸에 빌드한 날의 날짜가 남지 않게)
          <div
            role="status"
            aria-label="오늘의 운세를 불러오는 중"
            className="flex flex-col gap-3 [@media(max-height:640px)]:flex-row [@media(max-height:640px)]:items-center"
          >
            <Skeleton className="w-28" />
            <Skeleton className="h-5 w-52" />
          </div>
        ) : (
          <div className="min-w-0 [@media(max-height:640px)]:flex [@media(max-height:640px)]:items-center [@media(max-height:640px)]:gap-2">
            <p className="shrink-0 text-body-md text-label-alternative">
              {fortuneDate ? formatFortuneDate(fortuneDate) : TODAY.format()}
            </p>
            <p className="mt-2 text-title-lg [@media(max-height:640px)]:mt-0 [@media(max-height:640px)]:truncate [@media(max-height:640px)]:text-body-lg">
              {fortune ??
                (home || homeState ? '오늘의 운세를 불러오지 못했어요' : '준비한 만큼 돌아오는 날')}
            </p>
          </div>
        )}
        <Icon name="chevron-right" size={20} className="shrink-0 text-label-strong/16" />
      </Link>
    </>
  );
}
