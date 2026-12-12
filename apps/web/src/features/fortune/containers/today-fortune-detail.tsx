'use client';

import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { InlineBanner } from '@/shared/components/ui/inline-banner';
import { FortuneHeader } from '@/features/fortune/components/fortune-header';
import { FortuneStats } from '@/features/fortune/components/fortune-stats';
import { RhythmChart } from '@/features/fortune/components/rhythm-chart';
import { useOnlineStatus } from '@/features/fortune/hooks/use-online-status';
import type { TodayFortune } from '@/features/fortune/types';
import { formatFortuneDate } from '@/features/fortune/utils/format-fortune-date';

type TodayFortuneDetailProps = {
  fortune: TodayFortune;
};

/** 13. 운세 상세 (Figma `32`) */
export function TodayFortuneDetail({ fortune }: TodayFortuneDetailProps) {
  const isOnline = useOnlineStatus();

  // 공유 시트를 지원하지 않는 환경(데스크톱 등)에서는 링크를 복사한다
  const handleShare = async () => {
    const shareData = { title: fortune.title, url: window.location.href };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.url);
      }
    } catch {
      // 사용자가 공유 시트를 닫은 경우 등은 무시한다
    }
  };

  // TODO: 14. 개운법 상세 화면이 생기면 이동 (예: /fortune/mission)
  const openMission = () => {};

  return (
    <div className="flex flex-1 flex-col">
      <FortuneHeader onShare={handleShare} />

      {/* 32 · C · 오프라인 (Figma `354:2369`) */}
      {!isOnline && (
        <InlineBanner variant="offline">
          오프라인 상태예요. 마지막으로 받은 운세를 보여드려요
        </InlineBanner>
      )}

      <p className="mt-0.5 text-body-sm font-medium text-label-alternative">
        {formatFortuneDate(fortune.date)} · {fortune.dayPillar}
      </p>
      <h1 className="mt-2 text-headline font-semibold text-label-strong">{fortune.title}</h1>

      <div className="mt-2.5">
        <RhythmChart rhythm={fortune.rhythm} />
      </div>

      <section className="mt-[30px]">
        <h2 className="text-title-lg font-bold text-label-strong">{fortune.message.title}</h2>
        <p className="mt-2 text-body-lg font-medium text-label-strong">{fortune.message.body}</p>
      </section>

      <div className="mt-8 pb-6">
        <FortuneStats stats={fortune.stats} />
      </div>

      <BottomActions>
        <Button onClick={openMission}>오늘의 개운법 보기</Button>
      </BottomActions>
    </div>
  );
}
