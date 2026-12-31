import type { StoneResponse } from '@moun/api/server';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import type { Ref } from 'react';

import { WishBloom } from '@/features/stone/components/wish-bloom';
import { splitWishLines } from '@/features/stone/utils/wish-lines';
import { StateMessageButton } from '@/shared/components/state-message';
import { TowerStone } from '@/shared/components/ui/tower-stone';
import { cn } from '@/shared/utils/cn';
import { ELEMENT_HANJA, ELEMENT_NAME, ELEMENT_ORDER } from '@/shared/utils/element';
import { EASE_OUT } from '@/shared/utils/motion';

import styles from './foundation-screen.module.css';

/** 화면 가운데보다 조금 위에 놓이는 한 덩어리 (두 화면이 겹쳐 지나간다) */
const BLOCK_CLASS =
  'fixed inset-0 mx-auto flex max-w-120 flex-col items-center justify-center px-6 text-center';

/** 소원이 위로 빠지고 돌이 올라오는 시간 */
const SWAP = { duration: 0.8, ease: EASE_OUT };

type FoundationScreenProps = {
  /** 소원 확인이 끝나기 전이면 소원을, 끝나면 주춧돌을 보여준다 */
  phase: 'wish' | 'foundation';
  wish: string;
  previewName?: string;
  /** 아직 받는 중이면 undefined */
  stone: StoneResponse | undefined;
  /** 동작 줄이기면 움직임 없이 바로 보여준다 */
  reducedMotion: boolean;
  /** 홈으로 떠나는 중. 돌만 남기고 글자를 지운다 */
  leaving: boolean;
  stackError: boolean;
  onRetry: () => void;
  stoneRef: Ref<HTMLDivElement>;
};

/** 13 소원 확인 → 14 주춧돌 */
export function FoundationScreen({
  phase,
  wish,
  previewName,
  stone,
  reducedMotion,
  leaving,
  stackError,
  onRetry,
  stoneRef,
}: FoundationScreenProps) {
  return (
    <main className="flex flex-1 flex-col">
      <WishBloom />
      <AnimatePresence initial={!reducedMotion}>
        {phase === 'wish' || !stone ? (
          <m.div
            key="wish"
            className={cn(BLOCK_CLASS, 'gap-2.5 pb-[6.2dvh]')}
            exit={{ opacity: 0, y: -160 }}
            transition={reducedMotion ? { duration: 0 } : SWAP}
          >
            <WishConfirm wish={wish} reducedMotion={reducedMotion} />
          </m.div>
        ) : (
          <m.div
            key="foundation"
            className={cn(BLOCK_CLASS, 'gap-2.5 pb-[7.4dvh]')}
            initial={reducedMotion ? false : { opacity: 0, y: 220 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SWAP}
          >
            <FoundationIntro
              previewName={previewName}
              stone={stone}
              leaving={leaving}
              stackError={stackError}
              onRetry={onRetry}
              stoneRef={stoneRef}
            />
          </m.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function WishConfirm({ wish, reducedMotion }: { wish: string; reducedMotion: boolean }) {
  const lines = splitWishLines(wish);
  // 아래에서 올라오며 블러가 풀린다. 줄마다 0.09초씩 늦다.
  const rise = (order: number) => ({
    initial: reducedMotion ? (false as const) : { opacity: 0, y: 48, filter: 'blur(12px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 1.2, ease: EASE_OUT, delay: order * 0.09 },
  });
  return (
    <>
      <h1 className="text-headline" aria-label={wish}>
        {lines.map((line, index) => (
          <m.span key={index} className="block" {...rise(index)}>
            {line}
          </m.span>
        ))}
      </h1>
      <m.p {...rise(lines.length)}>
        <span className={cn(styles.promise, 'text-[1rem] leading-[1.4] tracking-[-0.02em]')}>
          꼭 이루어질 수 있게 모운이 도울게요
        </span>
      </m.p>
    </>
  );
}

type FoundationIntroProps = Pick<
  FoundationScreenProps,
  'previewName' | 'leaving' | 'stackError' | 'onRetry' | 'stoneRef'
> & { stone: StoneResponse };

function FoundationIntro({
  previewName,
  stone,
  leaving,
  stackError,
  onRetry,
  stoneRef,
}: FoundationIntroProps) {
  const knownElement = ELEMENT_ORDER.find((value) => value === stone.element);
  const elementLabel = knownElement
    ? `${ELEMENT_HANJA[knownElement]} · ${knownElement === 'WOOD' ? '새싹' : ELEMENT_NAME[knownElement]}의 기운`
    : '주춧돌에 기운을 담았어요';
  const textClass = cn(
    'motion-safe:transition-opacity motion-safe:duration-200',
    leaving && 'opacity-0',
  );
  return (
    <>
      <p
        className={cn(
          textClass,
          'text-[1rem] leading-[1.4] font-semibold tracking-[-0.02em] text-label-normal',
        )}
      >
        {previewName ? `${previewName}님` : '나'}의 주춧돌
      </p>
      <h1 className={cn(textClass, 'text-headline')}>{elementLabel}</h1>
      <div ref={stoneRef}>
        <TowerStone stone={stone} size={180} loading="eager" />
      </div>
      <p
        className={cn(
          textClass,
          'text-[1rem] leading-[1.4] font-normal tracking-[-0.02em] text-label-alternative',
        )}
      >
        이 돌 위에 필요한 기운을 하나씩 쌓아가요
      </p>
      {stackError && (
        <div className="absolute inset-x-6 bottom-[15dvh] flex flex-col items-center gap-4">
          <p role="alert" className="text-body-md text-status-negative">
            주춧돌을 놓지 못했어요. 다시 시도해주세요.
          </p>
          <StateMessageButton onClick={onRetry}>다시 시도</StateMessageButton>
        </div>
      )}
    </>
  );
}

/** 초안을 읽기 전이나 홈으로 이동하는 중. 배경빛만 먼저 보여준다. */
export function FoundationSkeleton() {
  return (
    <main aria-busy aria-label="불러오는 중" className="flex flex-1 flex-col">
      <WishBloom />
    </main>
  );
}
