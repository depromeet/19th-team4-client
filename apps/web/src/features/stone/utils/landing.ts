export const LANDING_RADIUS = 40;
export const STONE_OVERLAP = 11;

type Point = { x: number; y: number };

export function isWithinLandingRange(position: Point, target: Point) {
  return Math.hypot(position.x - target.x, position.y - target.y) <= LANDING_RADIUS;
}
