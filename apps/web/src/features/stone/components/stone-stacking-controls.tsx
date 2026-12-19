import { animate, m, useDragControls, useMotionValue, type Transition } from 'motion/react';
import { useEffect, useRef, useState, type RefObject } from 'react';

import { TowerStone } from '@/features/stone/components/tower-stone';
import {
  isWithinLandingRange,
  LANDING_RADIUS,
  STONE_OVERLAP,
} from '@/features/stone/utils/landing';
import { Toast } from '@/shared/components/ui/toast';

type Props = {
  towerRef: RefObject<HTMLDivElement | null>;
  stackingPending: boolean;
  stackError: boolean;
  onDragStart: () => void;
  towerOverflows: boolean;
  reducedMotion: boolean | null;
  onStack: () => Promise<boolean>;
};

export function StoneStackingControls({
  towerRef,
  stackingPending,
  stackError,
  onDragStart,
  towerOverflows,
  reducedMotion,
  onStack,
}: Props) {
  const [showAlignmentNotice, setShowAlignmentNotice] = useState(false);
  const dragControls = useDragControls();
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const landingTarget = useRef({ x: 0, y: 0 });
  const settling = useRef(false);
  const stoneRef = useRef<HTMLDivElement>(null);
  const [dragBounds, setDragBounds] = useState({ top: 0, bottom: 0, left: 0, right: 0 });

  useEffect(() => {
    if (!showAlignmentNotice) return;
    const timer = window.setTimeout(() => setShowAlignmentNotice(false), 3000);
    return () => window.clearTimeout(timer);
  }, [showAlignmentNotice]);

  const transition: Transition = reducedMotion
    ? { duration: 0 }
    : { type: 'spring', stiffness: 350, damping: 28 };

  function moveTo({ x, y }: { x: number; y: number }) {
    return Promise.all([animate(dragX, x, transition), animate(dragY, y, transition)]);
  }

  function measureTarget() {
    const slot = towerRef.current?.lastElementChild;
    const stone = stoneRef.current?.getBoundingClientRect();
    if (!slot || !stone) return false;
    const top = slot.getBoundingClientRect();
    const overlap =
      STONE_OVERLAP[slot.getAttribute('data-mission') === 'true' ? 'MISSION' : 'FOUNDATION'];
    landingTarget.current = {
      x: dragX.get() + top.left + top.width / 2 - stone.left - stone.width / 2,
      y: dragY.get() + top.top + overlap - stone.bottom,
    };
    return true;
  }

  async function settle(canLand: boolean) {
    if (settling.current) return;
    settling.current = true;
    const start = { x: 0, y: 0 };
    await moveTo(canLand ? landingTarget.current : start);
    if (canLand && !(await onStack())) await moveTo(start);
    settling.current = false;
  }

  const fade = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: reducedMotion ? 0 : 0.2 },
  };

  return (
    <>
      {/* 긴 돌탑은 아래쪽을 가려 끌어 올릴 돌과 구분한다. */}
      {towerOverflows && (
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-x-6 bottom-0 h-[min(303px,40dvh)] bg-linear-to-b from-transparent to-background-normal to-[calc(100%-var(--tower-bottom))]"
        />
      )}
      <m.p
        {...fade}
        aria-hidden
        className="pointer-events-none absolute bottom-[calc(var(--tower-bottom)-99px)] left-1/2 -translate-x-1/2 text-body-sm text-label-alternative"
      >
        끌어 올리기
      </m.p>
      <m.button
        {...fade}
        type="button"
        aria-label="돌을 끌어 올려 쌓기"
        disabled={stackingPending}
        drag={!stackingPending}
        dragListener={false}
        dragControls={dragControls}
        dragConstraints={dragBounds}
        dragElastic={0}
        dragMomentum={false}
        style={{ x: dragX, y: dragY }}
        onPointerDown={(event) => {
          if (settling.current || !measureTarget()) return;
          const area = event.currentTarget.parentElement?.getBoundingClientRect();
          const handle = event.currentTarget.getBoundingClientRect();
          setShowAlignmentNotice(false);
          onDragStart();
          if (area) {
            setDragBounds({
              top: Math.min(0, landingTarget.current.y - LANDING_RADIUS),
              bottom: 0,
              left: area.left - handle.left,
              right: area.right - handle.right,
            });
          }
          dragControls.start(event, { distanceThreshold: 0 });
        }}
        onDragEnd={(event) => {
          const canLand =
            event.type !== 'pointercancel' &&
            isWithinLandingRange({ x: dragX.get(), y: dragY.get() }, landingTarget.current);
          if (!canLand && event.type !== 'pointercancel') setShowAlignmentNotice(true);
          void settle(canLand);
        }}
        onClick={(event) => {
          if (event.detail !== 0 || settling.current || !measureTarget()) return;
          setShowAlignmentNotice(false);
          onDragStart();
          void settle(true);
        }}
        className="absolute bottom-[calc(var(--tower-bottom)-79px)] left-1/2 flex -translate-x-1/2 touch-none flex-col items-center"
      >
        <div ref={stoneRef} className="pointer-events-none">
          <TowerStone />
        </div>
      </m.button>
      {stackError && (
        <div className="pointer-events-none absolute right-0 bottom-[150px] left-0 z-30">
          <Toast variant="error">돌을 쌓지 못했어요. 다시 시도해주세요</Toast>
        </div>
      )}
      {showAlignmentNotice && (
        <div className="pointer-events-none absolute right-0 bottom-[150px] left-0 z-30">
          <Toast variant="error">돌의 좌우를 맞춰 다시 올려주세요</Toast>
        </div>
      )}
    </>
  );
}
