/** value 를 min~max 범위 안으로 맞춘다 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
