import { STONE_STEP_RATIO, stoneSway } from '@/features/milestone/utils/tower-layout';
import { balanceLines, estimateWidth } from '@/features/milestone/utils/wish-lines';

/** 공유 이미지 배치 (Figma 카드 272×340, 긴 이미지 폭 402). 미리보기와 저장 이미지가 같이 쓴다. */

/** 기본: 테마 바탕(다크 검정, 라이트 흰색). 편집에서 검정, 흰색, 내 돌 색을 고른다. */
export type ShareBackground = 'default' | 'black' | 'white' | 'stone';

export type ShareContent = {
  dayCount: number;
  /** 높이 표시 (마일스톤에서 열면 단계 기준값) */
  height: string;
  /** null 이면 소원을 빼고 그린다. */
  wish: string | null;
};

export type PlacedStone<T> = { stone: T; x: number; y: number; size: number };

export const CARD = { width: 272, height: 340, radius: 28, padding: 24 } as const;
/** 돌이 5개 이하면 바닥부터 다 보이고, 6개 이상이면 맨 위부터 보이고 아래는 잘린다. */
export const CARD_STONE = 76.5;
export const CARD_TOWER_X = 190;
export const CARD_TOWER_TOP = 32;
const CARD_GROUND = 324;
const CARD_WISH_WIDTH = 116;
/** 소원 아래 끝 (카드 아래에서 24px) */
export const CARD_WISH_BOTTOM = CARD.height - CARD.padding;

export const LONG = { width: 402, top: 76, gap: 60, bottom: 94 } as const;
const LONG_STONE = 90;

const step = (size: number) => size * STONE_STEP_RATIO;

/** 아래(주춧돌)부터 놓는다. 나중 돌이 앞에 그려진다. */
export function cardStones<T extends { id: number; type?: string }>(stones: readonly T[]) {
  const count = stones.length;
  const rise = step(CARD_STONE);
  // 5개 이하: 바닥(그림자)에 주춧돌을 놓는다. 6개 이상: 맨 위 돌을 위쪽에 맞춘다.
  const topY = count <= 5 ? CARD_GROUND - CARD_STONE - rise * (count - 1) : CARD_TOWER_TOP;
  return stones.map((stone, n): PlacedStone<T> => ({
    stone,
    x: CARD_TOWER_X + stoneSway(stone) * CARD_STONE - CARD_STONE / 2,
    y: topY + rise * (count - 1 - n),
    size: CARD_STONE,
  }));
}

/** 카드의 바닥 그림자 (5개 이하일 때만) */
export const CARD_SHADOW = { x: 133.5, y: 318.75, width: 113, height: 12.5, blur: 12.5 } as const;

export const cardWishLines = (wish: string) =>
  balanceLines(wish, CARD_WISH_WIDTH, estimateWidth(14));

/** 전체 돌탑(긴 이미지). 높이는 돌 개수에 비례한다. */
export function longLayout<T extends { id: number; type?: string }>(
  stones: readonly T[],
  hasWish: boolean,
) {
  const count = stones.length;
  const rise = step(LONG_STONE);
  const header = hasWish ? 36 + 10 + 34 : 36;
  const towerTop = LONG.top + header + LONG.gap;
  const towerHeight = count ? LONG_STONE + rise * (count - 1) : 0;
  const ground = towerTop + towerHeight;
  return {
    width: LONG.width,
    height: ground + LONG.bottom,
    titleY: LONG.top,
    wishY: LONG.top + 36 + 10,
    shadow: { x: 136, y: ground - 6, width: 130, height: 12, blur: 10 },
    stones: stones.map((stone, n): PlacedStone<T> => ({
      stone,
      x: LONG.width / 2 + stoneSway(stone) * LONG_STONE - LONG_STONE / 2,
      y: towerTop + rise * (count - 1 - n),
      size: LONG_STONE,
    })),
  };
}

const LIGHT_TONE = {
  base: '#ffffff',
  ink: '#15161a',
  day: 0.55,
  pill: 'rgb(21 22 26 / 4%)',
  shadow: 0.12,
};
const TONES = {
  black: {
    base: '#000000',
    ink: '#ffffff',
    day: 0.55,
    pill: 'rgb(255 255 255 / 14%)',
    shadow: 0.5,
  },
  white: LIGHT_TONE,
  stone: { ...LIGHT_TONE, day: 0.75 },
};

/** 고른 배경의 색. 기본 배경은 테마 토큰을 따르므로 null 이다. */
export const shareTone = (background: ShareBackground) =>
  background === 'default' ? null : TONES[background];

export type ShareKind = 'card' | 'long';
export const SHARE_KINDS: ShareKind[] = ['card', 'long'];

/** 시트가 올라오는 거리. 화면이 카드로 줄어드는 스프링과 같이 움직인다. */
export const SHEET_TRAVEL = 620;
export const SHARE_SPRING = { type: 'spring', stiffness: 145, damping: 18, mass: 1 } as const;

/** 시트 안 카드 미리보기 (272×340 의 0.706배) */
export const PREVIEW = { width: 192, height: 240 } as const;

/** 이미지 고르는 영역 가운데 카드 자리 */
export function cardRect(carousel: DOMRect) {
  return new DOMRect(
    carousel.x + (carousel.width - PREVIEW.width) / 2,
    carousel.y,
    PREVIEW.width,
    PREVIEW.height,
  );
}

export type ShareEdits = { background: ShareBackground; showWish: boolean };
export const DEFAULT_EDITS: ShareEdits = { background: 'default', showWish: true };

/** 편집에서 고르는 배경: 테마 기본색, 테마 반대색, 내 돌 색 */
export const editBackgrounds = (light: boolean): ShareBackground[] => [
  'default',
  light ? 'black' : 'white',
  'stone',
];

/** 내 돌 색 배경: 흰 바탕에 돌을 깔고 흐린 뒤(Figma 값) 흰색 90% 를 덮는다. */
export const STONE_BACKDROP = { overlay: 0.9, blur: { card: 60, long: 130 } } as const;

/** StoneColor 배치를 canvas 용 px 로 옮긴다. 맨 위 돌부터 줄마다 하나, 높이는 줄의 2배다. */
export function stoneBackdrop<T>(stones: readonly T[], width: number, height: number) {
  const top = stones.slice(-5).toReversed();
  const row = height / top.length;
  return top.map((stone, i) => ({
    stone,
    x: (i % 2 ? -0.21 : -0.49) * width,
    y: row * (i - 0.5),
    width: width * 1.7,
    height: row * 2,
  }));
}
