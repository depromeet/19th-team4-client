import type { StoneResponse } from '@moun/api/server';
import type { CSSProperties } from 'react';

import {
  CARD,
  CARD_SHADOW,
  CARD_WISH_BOTTOM,
  cardStones,
  cardWishLines,
  longLayout,
  type PlacedStone,
  type ShareBackground,
  type ShareContent,
  shareTone,
  STONE_BACKDROP,
} from '@/features/milestone/utils/share-layout';
import { StoneColor } from '@/features/milestone/components/stone-color';
import { isLightTheme } from '@/features/milestone/utils/theme';
import { TowerStone } from '@/shared/components/ui/tower-stone';
import { cn } from '@/shared/utils/cn';

type ShareImageProps = ShareContent & {
  /** 아래(주춧돌)부터 */
  stones: StoneResponse[];
  background?: ShareBackground;
  className?: string;
  style?: CSSProperties;
};

/** 고른 배경이 없으면 테마 토큰(다크 검정, 라이트 흰색)을 쓴다. 그림자는 라이트에서 12% 다. */
function surface(background: ShareBackground, darkShadow: number) {
  const tone = shareTone(background);
  return {
    className: tone ? undefined : 'bg-background-image-base text-label-strong',
    style: tone ? { background: tone.base, color: tone.ink } : undefined,
    day: tone?.day ?? 0.55,
    pill: tone ? { background: tone.pill } : undefined,
    shadow: tone?.shadow ?? (isLightTheme() ? 0.12 : darkShadow),
  };
}

/** 공유 카드 (272×340). 미리보기는 바깥에서 크기를 줄인다. */
export function ShareCard({
  dayCount,
  height,
  wish,
  stones,
  background = 'default',
  className,
  style,
}: ShareImageProps) {
  const look = surface(background, 0.45);
  return (
    <div
      className={cn('relative overflow-hidden', look.className, className)}
      style={{
        width: CARD.width,
        height: CARD.height,
        borderRadius: CARD.radius,
        ...look.style,
        ...style,
      }}
    >
      {background === 'stone' && <StoneBackdrop stones={stones} blur={STONE_BACKDROP.blur.card} />}
      {stones.length <= 5 && <Shadow {...CARD_SHADOW} opacity={look.shadow} />}
      <Stones placed={cardStones(stones)} />
      <p className="absolute top-6 left-6 flex flex-col gap-0.5">
        <span className="text-body-md-strong" style={{ opacity: look.day }}>
          {dayCount}일째
        </span>
        <span className="text-display">{height}</span>
      </p>
      {wish && (
        <p
          className="absolute left-6 text-body-md-strong whitespace-pre opacity-90"
          style={{ bottom: CARD.height - CARD_WISH_BOTTOM }}
        >
          {cardWishLines(wish).join('\n')}
        </p>
      )}
    </div>
  );
}

/** 전체 돌탑 긴 이미지 (폭 402, 높이는 돌 개수에 비례) */
export function ShareLongImage({
  dayCount,
  height,
  wish,
  stones,
  background = 'default',
  className,
  style,
}: ShareImageProps) {
  const look = surface(background, 0.5);
  const layout = longLayout(stones, Boolean(wish));
  return (
    <div
      className={cn('relative overflow-hidden', look.className, className)}
      style={{ width: layout.width, height: layout.height, ...look.style, ...style }}
    >
      {background === 'stone' && <StoneBackdrop stones={stones} blur={STONE_BACKDROP.blur.long} />}
      <Shadow {...layout.shadow} opacity={look.shadow} />
      <Stones placed={layout.stones} />
      <div
        className="absolute inset-x-0 flex flex-col items-center gap-2.5"
        style={{ top: layout.titleY }}
      >
        <p className="text-display">
          {dayCount}일째 · {height}
        </p>
        {wish && (
          <p
            className={cn(
              'rounded-full px-3.5 py-[7px] text-body-md-strong whitespace-nowrap',
              !look.pill && 'bg-line-strong',
            )}
            style={look.pill}
          >
            {wish}
          </p>
        )}
      </div>
    </div>
  );
}

/** 내 돌 색 배경. 부모 크기를 채우고, 돌 이미지가 오기 전에는 흰 바탕만 보인다. */
export function StoneBackdrop({
  stones,
  blur,
  overlay = STONE_BACKDROP.overlay,
}: {
  /** 아래(주춧돌)부터 */
  stones: readonly StoneResponse[];
  /** Figma 블러 값 (CSS 표준편차의 2배) */
  blur: number;
  overlay?: number;
}) {
  return (
    <div aria-hidden className="absolute inset-0 bg-static-white">
      <StoneColor stones={stones.toReversed()} style={{ filter: `blur(${blur / 2}px)` }} />
      <div className="absolute inset-0 bg-static-white" style={{ opacity: overlay }} />
    </div>
  );
}

function Stones({ placed }: { placed: PlacedStone<StoneResponse>[] }) {
  return placed.map(({ stone, x, y, size }) => (
    <TowerStone
      key={stone.id}
      stone={stone}
      size={size}
      loading="eager"
      className="absolute"
      style={{ left: x, top: y }}
    />
  ));
}

function Shadow({
  x,
  y,
  width,
  height,
  blur,
  opacity,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  blur: number;
  opacity: number;
}) {
  return (
    <div
      aria-hidden
      className="absolute rounded-[50%] bg-static-black"
      style={{ left: x, top: y, width, height, opacity, filter: `blur(${blur / 2}px)` }}
    />
  );
}
