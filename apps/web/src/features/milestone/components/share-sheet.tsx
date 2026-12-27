'use client';

import type { StoneResponse } from '@moun/api/server';
import {
  animate,
  m,
  type MotionValue,
  useDragControls,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import { type ReactNode, type Ref, useEffect, useId, useRef } from 'react';

import { type ShareChannel, ShareChannels } from '@/features/milestone/components/share-channels';
import { ShareCard, ShareLongImage } from '@/features/milestone/components/share-images';
import {
  CARD,
  LONG,
  PREVIEW,
  SHARE_KINDS,
  SHARE_SPRING,
  SHEET_TRAVEL,
  type ShareBackground,
  type ShareContent,
  type ShareKind,
} from '@/features/milestone/utils/share-layout';
import { Icon } from '@/shared/components/ui/icon';
import { cn } from '@/shared/utils/cn';

const PREVIEW_SCALE = PREVIEW.width / CARD.width;
const LONG_PREVIEW = { width: 169.41, height: 240, radius: 16.94, offset: -9.88 };
const LONG_SCALE = LONG_PREVIEW.width / LONG.width;
/** 옆 이미지까지의 거리. 옆 이미지는 0.9배, ±4° 기울이고 반투명하다. */
const SLIDE_GAP = 223;
const SWIPE_DISTANCE = 40;
/** 이만큼 끌어내리면 닫는다. */
const DISMISS_DISTANCE = 80;

const KIND_LABEL: Record<ShareKind, string> = { card: '카드', long: '전체 돌탑' };

const SUBTITLE: Record<ShareKind, (count: number) => string> = {
  card: () => '카드 한 장으로 깔끔하게 보내요',
  long: (count) => `돌 ${count}개가 한 장에 다 담겨요`,
};

type ShareSheetProps = ShareContent & {
  /** 아래(주춧돌)부터 */
  stones: StoneResponse[];
  background?: ShareBackground;
  /** 0 이면 화면 아래에 숨고 1 이면 다 올라온다. */
  progress: MotionValue<number>;
  index: number;
  onIndexChange: (index: number) => void;
  /** 이미지 고르는 영역. 가운데 첫 번째 카드 자리로 마일스톤 화면이 줄어든다. (cardRect) */
  carouselRef?: Ref<HTMLDivElement>;
  /** 화면이 카드로 다 줄어들기 전에는 진짜 카드를 숨긴다. */
  cardHidden?: boolean;
  onClose: () => void;
  onEdit: () => void;
  onChannel?: (channel: ShareChannel) => void;
  /** 이미지를 만드는 중인 채널 */
  busy?: ShareChannel | null;
  toast?: ReactNode;
  /** 편집 화면이 위에 떠 있어 Escape 와 누르기를 받지 않는다. */
  paused?: boolean;
};

export function ShareSheet({
  dayCount,
  height,
  wish,
  stones,
  background,
  progress,
  index,
  onIndexChange,
  carouselRef,
  cardHidden,
  onClose,
  onEdit,
  onChannel,
  busy,
  toast,
  paused = false,
}: ShareSheetProps) {
  const titleId = useId();
  const sheetRef = useRef<HTMLDivElement>(null);
  const y = useTransform(progress, (value) => (1 - value) * SHEET_TRAVEL);
  const dim = useTransform(progress, (value) => Math.min(1, Math.max(0, value)));
  const content = { dayCount, height, wish, stones, background };
  const dragControls = useDragControls();

  useEffect(() => {
    if (paused) return;
    sheetRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, paused]);

  return (
    <>
      {/* 시트 바깥을 누르면 닫는다. */}
      <m.div
        aria-hidden
        className="fixed inset-0 bg-background-dim"
        style={{ opacity: dim }}
        onClick={onClose}
      />
      <m.div
        ref={sheetRef}
        role="dialog"
        aria-modal
        aria-labelledby={titleId}
        tabIndex={-1}
        inert={paused}
        style={{ y }}
        className="absolute inset-x-0 bottom-0 outline-none"
      >
        {/* 손잡이와 제목을 아래로 끌어내리면 닫는다. */}
        <m.div
          drag="y"
          dragListener={false}
          dragControls={dragControls}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 1 }}
          dragSnapToOrigin
          onDragEnd={(_, { offset }) => offset.y > DISMISS_DISTANCE && onClose()}
          className="flex flex-col gap-6 overflow-hidden rounded-t-[32px] bg-background-raised pb-[calc(env(safe-area-inset-bottom)+38px)]"
        >
          <div
            onPointerDown={(event) => dragControls.start(event)}
            className="flex touch-none flex-col items-center gap-4 px-6 pt-3"
          >
            <div aria-hidden className="h-1 w-9 rounded-full bg-label-strong opacity-25" />
            <div className="flex w-full flex-col gap-1">
              <h2 id={titleId} className="text-headline text-label-strong">
                간절함을 공유해볼까요?
              </h2>
              <p className="text-body-lg text-label-alternative">
                {SUBTITLE[SHARE_KINDS[index]!](stones.length)}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4">
            <Carousel ref={carouselRef} index={index} onIndexChange={onIndexChange}>
              <div
                style={{
                  width: PREVIEW.width,
                  height: PREVIEW.height,
                  visibility: cardHidden ? 'hidden' : undefined,
                }}
              >
                <ShareCard
                  {...content}
                  className="origin-top-left"
                  style={{ transform: `scale(${PREVIEW_SCALE})` }}
                />
              </div>
              <div
                className="relative overflow-hidden"
                style={{
                  width: LONG_PREVIEW.width,
                  height: LONG_PREVIEW.height,
                  borderRadius: LONG_PREVIEW.radius,
                }}
              >
                <ShareLongImage
                  {...content}
                  className="origin-top-left"
                  style={{ transform: `translateY(${LONG_PREVIEW.offset}px) scale(${LONG_SCALE})` }}
                />
                {/* 돌이 6개 이상이면 아래가 시트 색으로 흐려진다. */}
                {stones.length > 5 && (
                  <div className="absolute inset-x-0 bottom-0 h-[104px] bg-linear-to-b from-transparent to-background-raised to-92%" />
                )}
              </div>
            </Carousel>
            <div className="flex">
              {SHARE_KINDS.map((kind, dot) => (
                <button
                  key={kind}
                  type="button"
                  aria-label={KIND_LABEL[kind]}
                  aria-pressed={dot === index}
                  onClick={() => onIndexChange(dot)}
                  // 점은 8px 이고 누르는 자리는 24px 이다.
                  className="-my-2 flex size-6 items-center justify-center first:-mr-1 last:-ml-1"
                >
                  <span
                    className={cn(
                      'size-2 rounded-full bg-label-strong',
                      dot !== index && 'opacity-30',
                    )}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onEdit}
              className="flex h-8 items-center gap-1.5 rounded-full bg-background-card-strong px-3.5 text-body-sm text-label-strong"
            >
              <Icon name="edit" size={18} />
              편집
            </button>
          </div>

          <ShareChannels onChannel={onChannel} busy={busy} />
        </m.div>
      </m.div>
      {/* 시트는 움직이므로 토스트는 시트 밖 위쪽에 둔다. */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+8px)] flex justify-center px-4">
          <div className="pointer-events-auto w-full max-w-md [&>*]:w-full">{toast}</div>
        </div>
      )}
    </>
  );
}

/** 두 이미지를 옆으로 밀어 고른다. 가운데 이미지만 원래 크기이고, 옆 이미지는 줄이고 기울인다. */
function Carousel({
  ref,
  index,
  onIndexChange,
  children,
}: {
  ref?: Ref<HTMLDivElement>;
  index: number;
  onIndexChange: (index: number) => void;
  children: ReactNode[];
}) {
  const reducedMotion = useReducedMotion();
  const position = useMotionValue(index);
  const start = useRef(0);

  useEffect(() => {
    const controls = animate(position, index, reducedMotion ? { duration: 0 } : SHARE_SPRING);
    return () => controls.stop();
  }, [index, position, reducedMotion]);

  const count = children.length;
  return (
    <m.div
      ref={ref}
      role="group"
      aria-roledescription="캐러셀"
      aria-label="공유할 이미지"
      className="relative h-60 w-full touch-pan-y select-none"
      onPanStart={() => {
        start.current = position.get();
      }}
      onPan={(_, { offset }) => {
        const next = start.current - offset.x / SLIDE_GAP;
        position.set(Math.min(count - 0.8, Math.max(-0.2, next)));
      }}
      onPanEnd={(_, { offset }) => {
        const step = Math.abs(offset.x) < SWIPE_DISTANCE ? 0 : offset.x < 0 ? 1 : -1;
        const next = Math.min(count - 1, Math.max(0, index + step));
        if (next === index) void animate(position, index, SHARE_SPRING);
        else onIndexChange(next);
      }}
    >
      {children.map((child, slot) => (
        <Slide
          key={slot}
          slot={slot}
          position={position}
          active={slot === index}
          onSelect={() => onIndexChange(slot)}
        >
          {child}
        </Slide>
      ))}
    </m.div>
  );
}

function Slide({
  slot,
  position,
  active,
  onSelect,
  children,
}: {
  slot: number;
  position: MotionValue<number>;
  active: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  const offset = useTransform(position, (value) => slot - value);
  const near = (value: number) => Math.min(1, Math.abs(value));
  const x = useTransform(offset, (value) => `calc(-50% + ${value * SLIDE_GAP}px)`);
  const scale = useTransform(offset, (value) => 1 - 0.1 * near(value));
  // Figma 의 회전은 반시계가 + 라서 오른쪽 이미지(-4°)는 CSS 로 4° 이다.
  const rotate = useTransform(offset, (value) => 4 * Math.sign(value) * near(value));
  const opacity = useTransform(offset, (value) => 1 - 0.5 * near(value));
  return (
    <m.div
      aria-hidden={!active}
      className="absolute top-0 left-1/2 origin-center"
      style={{ x, scale, rotate, opacity }}
      onClick={active ? undefined : onSelect}
    >
      {children}
    </m.div>
  );
}
