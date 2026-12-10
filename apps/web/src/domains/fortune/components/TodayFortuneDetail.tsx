'use client';

import { useRouter } from 'next/navigation';

import { BottomActions } from '@/components/layout/BottomActions';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { FortuneStats } from '@/domains/fortune/components/FortuneStats';
import { RhythmChart } from '@/domains/fortune/components/RhythmChart';
import type { TodayFortune } from '@/domains/fortune/types';
import { formatFortuneDate } from '@/domains/fortune/utils/formatFortuneDate';

type TodayFortuneDetailProps = {
  fortune: TodayFortune;
};

/** 13. 운세 상세 (Figma `32`) */
export function TodayFortuneDetail({ fortune }: TodayFortuneDetailProps) {
  const router = useRouter();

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
      {/* Figma Top Bar: 좌우 20px 이라 셸 여백(24px)보다 4px 바깥으로 */}
      <header className="-mx-1 flex h-14 items-center justify-between">
        <IconButton icon="back" aria-label="뒤로 가기" onClick={() => router.back()} />
        <IconButton icon="share" aria-label="공유하기" onClick={handleShare} />
      </header>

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
