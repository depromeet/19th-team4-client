import type { DailyMissionResponse } from '@moun/api/server';
import * as m from 'motion/react-m';
import Image from 'next/image';

import { riseIn } from '@/shared/utils/motion';

import { missionCaption } from '../utils/mission';

/** 미션 본문. 새 미션이 오면(다시 뽑기 포함) 차례로 떠오른다. */
export function MissionDetail({ mission: daily }: { mission: DailyMissionResponse }) {
  const { mission, sajuReason, wishReason } = daily;
  const reasons = [{ term: '오늘 내 사주', description: sajuReason.text }];
  // 소원 설명은 준비된 경우에만 보여준다. 그 밖의 상태는 본문이 null 이다.
  if (wishReason.status === 'READY' && wishReason.text) {
    reasons.push({ term: '소원과의 연결', description: wishReason.text });
  }

  return (
    <article className="flex flex-col gap-6 pt-3.5">
      <m.header {...riseIn(0)} className="flex flex-col gap-2">
        <p className="text-body-sm text-label-alternative">{missionCaption(mission)}</p>
        <h1 className="text-headline whitespace-pre-line">{mission.name}</h1>
      </m.header>

      <m.div
        {...riseIn(1)}
        className="relative flex h-40 items-center justify-center overflow-hidden rounded-20 bg-background-card-strong"
      >
        {mission.illustrationUrl?.startsWith('https://') ? (
          <Image src={mission.illustrationUrl} alt="" fill unoptimized className="object-cover" />
        ) : (
          <p aria-hidden className="text-caption text-label-alternative">
            미션 일러스트
          </p>
        )}
      </m.div>

      <m.dl {...riseIn(2)} className="flex flex-col gap-5 rounded-16 border border-line-strong p-5">
        {reasons.map(({ term, description }) => (
          <div key={term} className="flex flex-col gap-1.5 text-body-lg">
            <dt>{term}</dt>
            <dd className="text-label-alternative">{description}</dd>
          </div>
        ))}
      </m.dl>
    </article>
  );
}
