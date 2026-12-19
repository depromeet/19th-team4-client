'use client';

import { useGetTodayMission } from '@moun/api/server';
import { useRouter } from 'next/navigation';

import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { InlineBanner } from '@/shared/components/ui/inline-banner';
import { useOnlineStatus } from '@/shared/hooks/use-online-status';
import { FortuneStats } from '@/features/fortune/components/fortune-stats';
import { HourlyRhythmChart } from '@/features/fortune/components/hourly-rhythm-chart';
import { RhythmChart } from '@/features/fortune/components/rhythm-chart';
import type { TodayFortune } from '@/features/fortune/types';
import { formatFortuneDate } from '@/features/fortune/utils/format-fortune-date';

type TodayFortuneDetailProps = {
  fortune: TodayFortune;
};

/** 13. 운세 상세 (Figma `32`) */
export function TodayFortuneDetail({ fortune }: TodayFortuneDetailProps) {
  const router = useRouter();
  const isOnline = useOnlineStatus();
  const { data: missionId } = useGetTodayMission({
    query: { select: (response) => response.data?.id },
  });

  return (
    <div className="flex flex-1 flex-col">
      {/* 32 C 오프라인 배너. 헤더 아래 4px, 날짜 위 6px (Figma `354:2369`) */}
      {!isOnline && (
        <div className="my-1">
          <InlineBanner variant="offline">
            오프라인 상태예요. 마지막으로 받은 운세를 보여드려요
          </InlineBanner>
        </div>
      )}

      <p className="mt-0.5 text-body-sm font-medium text-label-alternative">
        {formatFortuneDate(fortune.date)} · {fortune.dayPillar}
      </p>
      <h1 className="mt-2 text-headline font-semibold text-label-strong">{fortune.title}</h1>

      {fortune.chart.kind === 'hourly' ? (
        <HourlyRhythmChart rhythm={fortune.chart.rhythm} />
      ) : (
        <div className="mt-2.5">
          <RhythmChart rhythm={fortune.chart.rhythm} />
        </div>
      )}

      <section className={fortune.chart.kind === 'hourly' ? 'mt-12' : 'mt-[30px]'}>
        <h2 className="text-title-lg font-bold text-label-strong">{fortune.message.title}</h2>
        <p className="mt-2 text-body-lg font-medium text-label-strong">{fortune.message.body}</p>
      </section>

      <div className="mt-[33px] pb-6">
        <FortuneStats stats={fortune.stats} />
      </div>

      <BottomActions>
        {/* 오늘의 개운 미션 상세 (14) */}
        <Button
          disabled={missionId === undefined}
          onClick={() => router.push(`/missions/${missionId}`)}
        >
          다음
        </Button>
      </BottomActions>
    </div>
  );
}
