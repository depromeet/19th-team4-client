export const LANDING_RADIUS = 40;

type Point = { x: number; y: number };

export function isWithinLandingRange(position: Point, target: Point) {
  return Math.hypot(position.x - target.x, position.y - target.y) <= LANDING_RADIUS;
}
