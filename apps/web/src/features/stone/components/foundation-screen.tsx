import type { StoneResponse } from '@moun/api/server';
import * as m from 'motion/react-m';

import { TowerStone } from '@/features/stone/components/tower-stone';
import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Sparkles } from '@/shared/components/ui/sparkles';
import { ELEMENT_HANJA, ELEMENT_NAME, ELEMENT_ORDER } from '@/shared/utils/element';
import { riseIn } from '@/shared/utils/motion';

const MAIN_CLASS =
  'relative isolate flex min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] flex-none flex-col';

/** Figma 30 반짝이 위치. 402px 너비와 글로우 높이(200px)에 대한 % */
const SPARKLES = [
  { left: 19.9, top: 13, size: 12 },
  { left: 79.1, top: 20, size: 9 },
  { left: 74.6, top: 90, size: 14 },
  { left: 23.9, top: 86, size: 8, opacity: 0.6 },
];

type Props = {
  previewName?: string;
  stone: StoneResponse;
  stackError: boolean;
  stackingPending: boolean;
  onPlace: () => void;
};

export function FoundationScreen({
  previewName,
  stone,
  stackError,
  stackingPending,
  onPlace,
}: Props) {
  const knownElement = ELEMENT_ORDER.find((value) => value === stone.element);
  const elementLabel = knownElement
    ? `${ELEMENT_HANJA[knownElement]} · ${knownElement === 'WOOD' ? '새싹' : ELEMENT_NAME[knownElement]}의 기운`
    : '주춧돌에 기운을 담았어요';
  const owner = previewName ? `${previewName}님` : '나';
  return (
    <main className={MAIN_CLASS}>
      <h1 className="pt-[88px] text-center text-display whitespace-pre-line">
        {`${owner}만의 첫 번째\n소원돌이에요`}
      </h1>
      <div className="relative -mx-6 mt-[55px] flex h-50 flex-col items-center justify-center">
        {/* Figma glow와 haze. 라이트(1164:7547)의 옅은 글로우는 accent-glow 토큰의 라이트 값이 맡는다. */}
        <span
          aria-hidden
          className="absolute h-50 w-75 rounded-full bg-accent-glow/35 blur-[30px]"
        />
        <span
          aria-hidden
          className="absolute top-8 h-[98px] w-[226px] rounded-full bg-accent-glow/35 blur-[25px]"
        />
        <Sparkles motion="entrance" items={SPARKLES} />
        <m.div {...riseIn(0, { distance: -16 })}>
          <TowerStone stone={stone} />
        </m.div>
      </div>
      <div className="mt-[55px] text-center">
        <p className="text-body-sm text-label-alternative">주춧돌 속성</p>
        <p className="mt-1.5 text-headline">{elementLabel}</p>
        <p className="mt-[7px] text-body-lg text-label-alternative">
          {owner}에게 필요한 기운을 담았어요
        </p>
      </div>
      {stackError && (
        <p role="alert" className="text-center">
          주춧돌을 놓지 못했어요. 다시 시도해주세요.
        </p>
      )}
      <BottomActions sticky={false}>
        <Button loading={stackingPending} onClick={() => void onPlace()}>
          다음
        </Button>
      </BottomActions>
    </main>
  );
}

/** 30 주춧돌을 받기 전 (사주 연결과 소원 저장 중, 또는 홈으로 이동 중) */
export function FoundationSkeleton() {
  return (
    <main aria-busy aria-label="불러오는 중" className={MAIN_CLASS}>
      {/* 제목 두 줄(Figma y 150, 줄 높이 36px)의 가운데에 막대를 둔다. */}
      <div className="flex flex-col items-center gap-4 pt-[96px]">
        <Skeleton className="h-5 w-50" />
        <Skeleton className="h-5 w-30" />
      </div>
      {/* 속성 문구 Figma y 532 = 상태 바 62 + 막대 아래 152 + 318 */}
      <div className="mt-[318px] flex flex-col items-center gap-3">
        <Skeleton className="h-3.5 w-15" />
        <Skeleton className="h-6 w-40" />
        <Skeleton className="w-50" />
      </div>
      <BottomActions sticky={false}>
        <Button disabled>다음</Button>
      </BottomActions>
    </main>
  );
}
