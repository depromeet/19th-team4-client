/** 이보다 낮은 화면에서는 돌과 간격을 줄인다. result.module.css 의 max-height 와 같다. */
export const SMALL_HEIGHT = 770;

/** 결과 화면 순서 (Figma 11-2 ~ 11-14) */
export const CARD_KEYS = [
  'overview',
  'pastMonths',
  'pastEnergy',
  'keyword',
  'targetEnergy',
  'changes',
  'topThree',
  'fit',
  'dayMaster',
  'impression',
  'neededEnergy',
  'remedy',
  'wish',
] as const;

export type CardKey = (typeof CARD_KEYS)[number];

export const CARD_INDEX = Object.fromEntries(CARD_KEYS.map((key, index) => [key, index])) as Record<
  CardKey,
  number
>;
