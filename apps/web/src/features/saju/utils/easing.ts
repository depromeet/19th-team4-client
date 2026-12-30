export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/** a 에서 b 까지 가는 동안 0 → 1 로 부드럽게 바뀐다. (GLSL smoothstep) */
export function smoothstep(a: number, b: number, value: number) {
  const t = clamp((value - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
