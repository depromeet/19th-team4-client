import Link from 'next/link';
import type { HomeResponse } from '@moun/api/server';
import { IconButton } from '@/shared/components/ui/icon-button';
import { Skeleton } from '@/shared/components/ui/skeleton';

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
  return (
    <>
      <header className="-mx-1 flex h-14 items-center justify-between gap-2 [@media(max-height:640px)]:h-12">
        <div className="flex items-center gap-1.5 overflow-hidden whitespace-nowrap">
          {homeState === 'pending' ? (
            <Skeleton className="my-1 w-40" />
          ) : (
            <h1 className="truncate text-[17px] leading-[1.2] font-medium tracking-[-0.02em]">
              {home?.wish.content ??
                previewWish ??
                (homeState === 'error' ? '돌탑을 불러오지 못했어요' : '올해 안에 최종 합격하기')}
            </h1>
          )}
          <span className="shrink-0 text-[15px] tracking-[-0.02em] text-label-alternative">
            {homeState ? '' : `${home?.wish.dayCount ?? 12}일째`}
          </span>
        </div>
        <div className="-mr-2.5 flex shrink-0 items-center" inert={recordOpen}>
          <button
            type="button"
            aria-label="알림"
            className="size-11 bg-[url('/images/stone/bell.svg')] bg-center bg-no-repeat"
          />
          <IconButton icon="mypage" aria-label="마이페이지" className="bg-transparent" />
        </div>
      </header>
      <Link
        href="/fortune/today"
        inert={recordOpen}
        className={`flex h-[84px] items-center justify-between motion-safe:transition-opacity motion-safe:duration-200 motion-safe:ease-[ease] [@media(max-height:640px)]:h-11 ${recordOpen ? 'opacity-0' : ''}`}
      >
        <div className="min-w-0 [@media(max-height:640px)]:flex [@media(max-height:640px)]:items-center [@media(max-height:640px)]:gap-2">
          <p className="shrink-0 text-body-md text-label-alternative">오늘의 운세</p>
          {fortunePending ? (
            <div
              role="status"
              aria-label="오늘의 운세를 불러오는 중"
              className="mt-1.5 flex h-7 min-w-0 items-center [@media(max-height:640px)]:mt-0"
            >
              <Skeleton className="h-5 w-52" />
            </div>
          ) : (
            <p className="mt-1.5 text-title-lg [@media(max-height:640px)]:mt-0 [@media(max-height:640px)]:truncate [@media(max-height:640px)]:text-body-lg">
              {fortune ??
                (home || homeState ? '오늘의 운세를 불러오지 못했어요' : '준비한 만큼 돌아오는 날')}
            </p>
          )}
        </div>
        <img src="/images/stone/chevron.svg" alt="" width={20} height={20} />
      </Link>
    </>
  );
}
