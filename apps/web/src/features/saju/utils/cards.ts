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
