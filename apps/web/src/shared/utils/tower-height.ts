/**
 * 돌탑 높이 (mm 정수로 더한다). 돌 하나는 2.5~3cm.
 * shortcut: 서버가 돌 높이를 아직 내려주지 않아 돌 id 로 정한다. 값이 생기면 그 값을 쓴다.
 */
export const MIN_STONE_MM = 25;
export const MAX_STONE_MM = 30;

/** 정수 해시 (mulberry32 의 한 단계). 같은 id 는 늘 같은 값이다. */
export function hashId(id: number, salt = 0) {
  let t = (id + salt * 0x9e3779b9 + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return (t ^ (t >>> 14)) >>> 0;
}

export function stoneHeightMm(stone: { id: number }) {
  return MIN_STONE_MM + (hashId(stone.id) % (MAX_STONE_MM - MIN_STONE_MM + 1));
}

export function towerHeightMm(stones: readonly { id: number }[]) {
  return stones.reduce((sum, stone) => sum + stoneHeightMm(stone), 0);
}

const trimZeros = (value: string) => value.replace(/\.?0+$/, '');

/** 높이 표시: 19.6cm, 1m 부터는 소수 둘째 자리까지 버림(184.6cm → 1.84m). 끝자리 0 은 뺀다. */
export function formatHeight(mm: number) {
  if (mm < 1000) return `${trimZeros((mm / 10).toFixed(1))}cm`;
  return `${trimZeros((Math.floor(mm / 10) / 100).toFixed(2))}m`;
}
