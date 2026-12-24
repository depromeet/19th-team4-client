'use client';

import type { StoneResponse } from '@moun/api/server';
import { useEffect, useId, useRef } from 'react';

import { StoneColor } from '@/features/milestone/components/stone-color';
import { SCENE_STONE, STONE_STEP_RATIO, stoneSway } from '@/features/milestone/utils/tower-layout';
import { balanceLines } from '@/features/milestone/utils/wish-lines';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { TowerStone } from '@/shared/components/ui/tower-stone';

/** 그 아래 돌은 화면 밖이라 그리지 않는다. */
const TOWER_STONES = 14;

type MilestoneSceneProps = {
  dayCount: number;
  /** 큰 숫자 (단계 기준값, 예: 20cm) */
  height: string;
  copy: string;
  wish: string;
  /** 맨 위 돌부터 */
  stones: StoneResponse[];
  onClose: () => void;
  onShare?: () => void;
};

export function MilestoneScene({
  dayCount,
  height,
  copy,
  wish,
  stones,
  onClose,
  onShare,
}: MilestoneSceneProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  // 닫기 버튼에 포커스 링이 뜨지 않게 대화상자 자체에 포커스를 둔다.
  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal
      aria-labelledby={titleId}
      ref={dialogRef}
      tabIndex={-1}
      className="fixed inset-0 z-[60] flex justify-center outline-none"
    >
      {/* Figma 1650:34799 (402×874). 좌표는 safe-area 위쪽 끝을 Figma 상태바 아래(y 62)로 본다. */}
      <div className="relative isolate h-dvh w-full max-w-120 overflow-hidden bg-background-image-base">
        {/* 내 돌 색 배경: 맨 위 돌 5개를 크게 깔고 흐린 뒤 덮개 두 겹을 얹는다. */}
        <StoneColor
          stones={stones}
          className="-z-2 transform-gpu opacity-75 blur-[54px] saturate-150"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-1 bg-background-image-overlay mask-[linear-gradient(to_bottom,rgb(0_0_0/73.7%),rgb(0_0_0/63.2%)_45%,rgb(0_0_0/89.5%))]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-1 bg-background-image-overlay mask-[linear-gradient(to_right,rgb(0_0_0/59.2%),transparent_75%)]"
        />

        {/* 돌탑은 버튼 위(Figma y 604 → 772)에서 투명해진다. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 mask-[linear-gradient(to_bottom,black_calc(100%_-_236px_-_max(env(safe-area-inset-bottom),1rem)),transparent_calc(100%_-_68px_-_max(env(safe-area-inset-bottom),1rem)))]"
        >
          {/* 가운데 x 는 화면 오른쪽에서 110px */}
          <div className="absolute top-[calc(env(safe-area-inset-top)+60px)] left-[calc(100%-110px)]">
            {stones.slice(0, TOWER_STONES).map((stone, index) => (
              <div
                key={stone.id}
                className="absolute"
                style={{
                  left: SCENE_STONE * (stoneSway(stone) - 0.5),
                  top: SCENE_STONE * STONE_STEP_RATIO * index,
                  zIndex: TOWER_STONES - index,
                }}
              >
                <TowerStone stone={stone} size={SCENE_STONE} />
              </div>
            ))}
          </div>
        </div>

        <header className="absolute inset-x-0 top-[env(safe-area-inset-top)] flex h-14 items-center justify-end px-4">
          <IconButton icon="close" aria-label="닫기" onClick={onClose} />
        </header>

        <div className="absolute top-[calc(env(safe-area-inset-top)+56px)] left-6">
          <h2 id={titleId}>
            <span className="block text-title-md text-label-strong">{dayCount}일째</span>
            <span className="mt-px block text-[60px] leading-[83px] font-bold tracking-[-0.02em] text-label-strong tabular-nums">
              {height}
            </span>
            <span className="mt-0.5 block text-body-lg whitespace-pre-line text-label-alternative">
              {copy}
            </span>
          </h2>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex flex-col pb-[max(env(safe-area-inset-bottom),1rem)]">
          {/* 아래 끝(버튼 위 27px)을 고정하고 위로 늘어난다. */}
          <p className="mx-6 mb-[19px] w-44 text-title-md [overflow-wrap:anywhere] whitespace-pre-line text-label-normal">
            {balanceLines(wish, 176).join('\n')}
          </p>
          <div className="h-16 px-4 pt-2">
            {onShare && <Button onClick={onShare}>공유하기</Button>}
          </div>
        </div>
      </div>
    </div>
  );
}
