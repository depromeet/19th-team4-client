'use client';

import { useGetTodayFortune } from '@moun/api/server';

import { FortuneHeader } from '@/features/fortune/components/fortune-header';

/**
 * 운세 상세의 모든 상태(정상, 로딩, 실패, 오프라인)가 같이 쓰는 상단 바.
 * 본문 경계 밖에 두고, 운세를 불러온 뒤에만(캐시를 읽기만 한다) 공유를 켠다.
 */
export function TodayFortuneHeader() {
  const { data } = useGetTodayFortune({ query: { enabled: false } });
  const title = data?.data?.headline;

  // 공유 시트를 지원하지 않는 환경(데스크톱 등)에서는 링크를 복사한다
  const handleShare = async () => {
    const url = window.location.href;
    try {
      await (navigator.share
        ? navigator.share({ title, url })
        : navigator.clipboard.writeText(url));
    } catch {
      // 사용자가 공유 시트를 닫은 경우 등은 무시한다
    }
  };

  return <FortuneHeader onShare={title === undefined ? undefined : handleShare} />;
}
