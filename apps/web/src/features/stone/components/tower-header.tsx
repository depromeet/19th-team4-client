import Link from 'next/link';
import type { HomeResponse } from '@moun/api/server';
import { IconButton } from '@/shared/components/ui/icon-button';
import { Skeleton } from '@/shared/components/ui/skeleton';

type Props = {
  home?: HomeResponse;
  previewWish?: string;
  homeState?: 'pending' | 'error';
  fortune?: string;
  /** 운세를 받는 중이면 실패 문구 대신 자리만 보여준다. */
  fortunePending?: boolean;
};

export function TowerHeader({ home, previewWish, homeState, fortune, fortunePending }: Props) {
  return (
    <>
      <header className="flex h-[62px] items-center justify-between gap-2">
        <div className="flex items-baseline gap-1.5 whitespace-nowrap">
          {homeState === 'pending' ? (
            <Skeleton className="my-1 w-40" />
          ) : (
            <h1 className="text-title-md">
              {home?.wish.content ??
                previewWish ??
                (homeState === 'error' ? '돌탑을 불러오지 못했어요' : '올해 안에 최종 합격하기')}
            </h1>
          )}
          <span className="text-cream/50 text-body-lg">
            {homeState ? '' : `${home?.wish.dayCount ?? 12}일째`}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="알림"
            className="flex size-11 items-center justify-center"
          >
            <img src="/images/stone/bell.svg" alt="" width={24} height={24} />
          </button>
          <IconButton icon="mypage" aria-label="마이페이지" className="bg-transparent" />
        </div>
      </header>
      <Link href="/fortune/today" className="flex h-[84px] items-center justify-between">
        <div>
          <p className="text-cream/55 text-body-md">오늘의 운세</p>
          {fortunePending ? (
            <div
              role="status"
              aria-label="오늘의 운세를 불러오는 중"
              className="mt-1.5 flex h-7 items-center"
            >
              <Skeleton className="h-5 w-52" />
            </div>
          ) : (
            <p className="mt-1.5 text-title-lg">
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
