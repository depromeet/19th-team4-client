import { animate, m, useDragControls, useMotionValue, type Transition } from 'motion/react';
import { useEffect, useRef, useState, type RefObject } from 'react';

import { TowerStone } from '@/features/stone/components/tower-stone';
import {
  isWithinLandingRange,
  LANDING_RADIUS,
  STONE_OVERLAP,
} from '@/features/stone/utils/landing';
import { Icon } from '@/shared/components/ui/icon';
import { Toast } from '@/shared/components/ui/toast';
import { cn } from '@/shared/utils/cn';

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

  async function stack() {
    if (!(await onStack())) await moveTo({ x: 0, y: 0 });
  }

  return (
    <>
      {/* 긴 돌탑은 아래쪽을 가려 끌어 올릴 돌과 구분한다. */}
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute -inset-x-6 bottom-0 bg-linear-to-b from-transparent to-background-normal',
          towerOverflows ? 'h-[303px] to-66%' : 'h-[240px] via-background-normal/80',
        )}
      />
      <p
        aria-hidden
        className="pointer-events-none absolute bottom-[43px] left-1/2 -translate-x-1/2 text-body-sm text-label-alternative"
      >
        끌어 올리기
      </p>
      <Icon
        name="arrow-up"
        data-testid="lift-arrow"
        className="pointer-events-none absolute bottom-[163px] left-1/2 -translate-x-1/2 text-label-strong/18"
      />
      <m.button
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
          const tower = towerRef.current?.getBoundingClientRect();
          const stone = stoneRef.current?.getBoundingClientRect();
          const area = event.currentTarget.parentElement?.getBoundingClientRect();
          const handle = event.currentTarget.getBoundingClientRect();
          if (settling.current) return;
          setShowAlignmentNotice(false);
          onDragStart();
          if (tower && stone && area) {
            const topSlot = towerRef.current?.lastElementChild;
            const topStone = topSlot?.getBoundingClientRect();
            const targetX = topStone
              ? topStone.left + topStone.width / 2
              : tower.left + tower.width / 2;
            const targetY = topStone
              ? topStone.top -
                stone.height / 2 +
                STONE_OVERLAP[
                  topSlot?.getAttribute('data-mission') === 'true' ? 'MISSION' : 'FOUNDATION'
                ]
              : tower.top - stone.height / 2;
            landingTarget.current = {
              x: targetX - (stone.left + stone.width / 2),
              y: targetY - (stone.top + stone.height / 2),
            };
            setDragBounds({
              top: Math.min(0, landingTarget.current.y - LANDING_RADIUS),
              bottom: 0,
              left: area.left - handle.left,
              right: area.right - handle.right,
            });
          }
          dragControls.start(event, { distanceThreshold: 0 });
        }}
        onDragEnd={async (event) => {
          const canLand =
            event.type !== 'pointercancel' &&
            isWithinLandingRange({ x: dragX.get(), y: dragY.get() }, landingTarget.current);
          if (!canLand && event.type !== 'pointercancel') setShowAlignmentNotice(true);
          const target = canLand ? landingTarget.current : { x: 0, y: 0 };
          settling.current = true;
          await moveTo(target);
          settling.current = false;
          if (canLand) await stack();
        }}
        onClick={(event) => {
          if (event.detail === 0) void stack();
        }}
        className="absolute bottom-[63px] left-1/2 flex -translate-x-1/2 touch-none flex-col items-center"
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
