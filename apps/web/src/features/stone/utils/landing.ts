export const LANDING_RADIUS = 40;
/**
 * 아래 돌 종류별로 위 미션돌 박스가 겹치는 높이(px). 보이는 돌이 맞닿도록
 * 미션돌 아래 여백(5.76% × 110)과 아래 돌 위 여백(주춧돌 5.15%, 미션돌 11.52% × 110)을 더했다. (shared/utils/stone-assets)
 */
export const STONE_OVERLAP = { FOUNDATION: 12, MISSION: 19 } as const;

type Point = { x: number; y: number };

export function isWithinLandingRange(position: Point, target: Point) {
  return Math.hypot(position.x - target.x, position.y - target.y) <= LANDING_RADIUS;
}
