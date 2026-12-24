'use client';

import { useGetHome } from '@moun/api/server';
import { useReducedMotion } from 'motion/react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { MilestoneScene } from '@/features/milestone/components/milestone-scene';
import { isMilestoneSeen, markMilestoneSeen } from '@/features/milestone/utils/milestone-storage';
import { crossedMilestone, findMilestone } from '@/features/milestone/utils/milestones';
import { stoneHeightMm, towerHeightMm } from '@/shared/utils/tower-height';

/** 홈 돌탑에 돌이 안착하는 움직임(약 0.8초) 뒤에 띄운다. */
export const MILESTONE_DELAY_MS = 900;

/** 쌓은 높이가 단계에 처음 닿으면 홈 위에 마일스톤 달성 화면을 띄운다. */
export function MilestoneContainer() {
  const stacked = useSearchParams().get('stacked') === '1';
  const reducedMotion = useReducedMotion();
  const home = useGetHome({ query: { retry: false } }).data?.data;
  const [shownCm, setShownCm] = useState<number | null>(null);

  // 쌓은 직후 단계를 처음 넘었을 때만 띄우고, 띄우면 바로 본 것으로 기록한다.
  useEffect(() => {
    const top = home?.stackedStones.at(-1);
    if (!home || !stacked || !top) return;
    const after = towerHeightMm(home.stackedStones);
    const milestone = crossedMilestone(after - stoneHeightMm(top), after);
    if (!milestone || isMilestoneSeen(home.wish.id, milestone.cm)) return;
    const timer = setTimeout(
      () => {
        markMilestoneSeen(home.wish.id, milestone.cm);
        setShownCm(milestone.cm);
      },
      reducedMotion ? 0 : MILESTONE_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [home, stacked, reducedMotion]);

  const milestone = shownCm === null ? undefined : findMilestone(shownCm);
  if (!home || !milestone) return null;
  return (
    <MilestoneScene
      dayCount={home.wish.dayCount}
      height={milestone.label}
      copy={milestone.copy}
      wish={home.wish.content}
      stones={home.stackedStones.toReversed()}
      onClose={() => setShownCm(null)}
    />
  );
}
