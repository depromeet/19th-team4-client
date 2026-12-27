/**
 * 마일스톤 달성 화면의 움직임 (시안 "돌탑 마일스톤 모션"의 식 그대로).
 * t 는 화면이 뜬 뒤 초, 좌표는 402×874 기준 px, y 는 safe-area 위 끝(Figma y 62)부터 잰다.
 */

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const outCubic = (p: number) => 1 - (1 - p) ** 3;
const inOutCubic = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - 4 * (1 - p) ** 3);
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** 돌 너비 141px 가 배율 2.3 이다. 탑을 타고 올라갈 때는 배율을 줄여 탑 전체가 보이게 한다. */
const BASE_SCALE = 2.3;
/** 돌이 떨어지기 시작해 닿을 때까지 */
const DROP = 0.36;
/** 돌이 떨어지기 시작하는 높이 (배율 2.3 에서) */
const DROP_HEIGHT = 330;
/** 쌓는 동안 새 돌 윗면이 오는 y (Figma 430) 와 다 올라온 탑 윗면 y (Figma 122) */
export const STACK_TOP = 368;
export const REST_TOP = 60;
/** 물결치는 돌 개수 (맨 위부터) */
const RIPPLE_STONES = 11;

type Timeline = {
  /** n 번째 돌(아래부터)이 닿는 시각 */
  land: number[];
  /** 탑을 타고 빠르게 올라가는 구간 (돌 11개 초과일 때만) */
  fast?: { from: number; to: number; minScale: number };
  /** 마지막 돌이 닿아 달성하는 순간 */
  hit: number;
  /** 탑이 올라오기 시작하는 순간 */
  up: number;
  /** 문구와 버튼까지 다 나온 순간. 재생 중에 누르면 여기로 건너뛴다. */
  end: number;
};

export function timeline(count: number): Timeline {
  const land: number[] = [];
  let t = 0.75;
  let fast: Timeline['fast'];
  if (count <= 11) {
    for (let n = 0; n < count; n++) {
      land.push(t);
      t += n === count - 2 ? 0.55 : 0.31 - 0.014 * n;
    }
  } else {
    // 처음 3개는 하나씩, 그 뒤로는 탑을 타고 빠르게 올라간다.
    const climb = 1.1 + 0.55 * Math.log(count / 11);
    for (let n = 0; n < 3; n++) {
      land.push(t);
      t += 0.31 - 0.03 * n;
    }
    const from = land[2]! + 0.1;
    for (let n = 3; n < count - 1; n++)
      land.push(from + 0.08 + (climb * Math.acos(1 - (2 * (n - 2)) / (count - 3))) / Math.PI);
    const to = land[count - 2]!;
    land.push(to + 0.75); // 마지막 돌 앞에서 한 박자 쉰다.
    fast = { from, to, minScale: BASE_SCALE / (count / 11) ** 0.35 };
  }
  const hit = land[count - 1] ?? 0;
  const up = hit + 0.3;
  return { land, fast, hit, up, end: up + 2.2 };
}

type Camera = {
  /** 닿은 돌 개수 */
  landed: number;
  /** 새 돌 윗면을 STACK_TOP 에 맞추려고 탑을 내린 거리 (배율 1 = 돌 너비 141px 기준 px) */
  offset: number;
  /** 돌 크기 배율 (1 = 141px) */
  scale: number;
};

/**
 * @param steps 아래부터 n 번째 돌을 얹을 때 탑이 높아지는 거리 (배율 1 기준 px)
 */
export function camera(line: Timeline, steps: readonly number[], t: number): Camera {
  let landed = 0;
  let offset = 0;
  const count = line.land.length;
  for (let n = 0; n < count; n++) {
    const land = line.land[n]!;
    if (t < land - 0.12) break;
    const climbing = n > 2 && n < count - 1 && line.fast;
    offset += steps[n]! * outCubic(clamp((t - land + 0.12) / (climbing ? 0.3 : 0.42)));
    if (t >= land) landed++;
  }
  let scale = BASE_SCALE;
  if (line.fast) {
    const { from, to, minScale } = line.fast;
    const d = to - from;
    const a = inOutCubic(clamp((t - from) / (d * 0.55)));
    const b = inOutCubic(clamp((t - from - d * 0.62) / (d * 0.38 + 0.3)));
    scale = BASE_SCALE * (minScale / BASE_SCALE) ** (a * (1 - b));
  }
  return { landed, offset, scale: scale / BASE_SCALE };
}

type StoneFrame = {
  opacity: number;
  /** 떨어지는 중일 때 닿을 자리보다 위에 있는 거리 (배율 1 기준 px) */
  lift: number;
  /** 눌림·물결을 더한 가로·세로 배율. 기준점은 바닥 가운데 */
  scaleX: number;
  scaleY: number;
};

/** 아래부터 n 번째 돌의 t 시각 모습. 떨어지기 전이면 null */
export function stoneFrame(line: Timeline, n: number, t: number): StoneFrame | null {
  const land = line.land[n]!;
  const p = clamp((t - land + DROP) / DROP);
  if (!p) return null;
  const a = t - land;
  const squash = a > 0 ? Math.exp(-a * 12) * Math.cos(a * 26) * 0.12 : 0;
  const count = line.land.length;
  const order = n - Math.max(0, count - RIPPLE_STONES);
  const w = t - line.up - 0.35 - order * 0.055;
  const ripple =
    order >= 0 && w > 0 ? Math.exp(-w * 6) * Math.sin(clamp(w / 0.5) * Math.PI) * 0.16 : 0;
  return {
    opacity: clamp(p * 3),
    lift: (1 - p * p) * DROP_HEIGHT,
    scaleX: 1 + squash + ripple,
    scaleY: 1 - squash + ripple,
  };
}

/** 쌓는 동안의 큰 숫자: 정수 cm, 1m 부터 0.1m 단위로 버림. */
export function formatClimbing(mm: number) {
  const cm = mm / 10 + 1e-6;
  return cm < 100 ? `${Math.floor(cm)}cm` : `${Math.floor(cm / 10) / 10}m`;
}

/**
 * 큰 숫자. 돌이 닿을 때마다 그 돌 높이만큼 0.14초 동안 올라가고, 마지막 돌에서 단계 기준값으로 맞춘다.
 * 마지막 돌 전에 기준값이 미리 보이지 않게 한 칸 낮춰 보여준다(5m 직전은 4.9m).
 * @param heights 아래부터 n 개를 쌓았을 때의 높이(mm). heights[0] = 0
 */
export function heightLabel(
  line: Timeline,
  heights: readonly number[],
  goalCm: number,
  goalLabel: string,
  t: number,
) {
  const count = line.land.length;
  let landed = 0;
  while (landed < count && t >= line.land[landed]!) landed++;
  if (landed === count) return goalLabel;
  if (!landed) return formatClimbing(0);
  const q = t - line.land[landed - 1]!;
  const label = formatClimbing(mix(heights[landed - 1]!, heights[landed]!, clamp(q / 0.14)));
  return label === formatClimbing(goalCm * 10)
    ? formatClimbing(goalCm * 10 - (goalCm < 100 ? 10 : 100))
    : label;
}

/** 달성 순간 큰 숫자가 한 번 커졌다 돌아온다. (기준점 왼쪽 위) */
export const numberPop = (line: Timeline, t: number) =>
  t > line.hit ? Math.exp(-(t - line.hit) * 7) * Math.sin((t - line.hit) * 17) * 0.16 : 0;

type SceneFrame = {
  /** 뒤 홈 화면을 흐리게 하는 막 */
  blur: number;
  /** 뒤 홈 화면을 덮는 바탕색 */
  dim: number;
  /** 내 돌 색 배경 */
  tint: number;
  /** 배경 덮개. 달성 순간 한 번 걷혔다 돌아온다. */
  cover: number;
  /** 일수와 큰 숫자 */
  title: number;
  /** 설명, 소원, 공유하기·닫기 (0 → 1) */
  copy: number;
  wish: number;
  actions: number;
  /** 탑이 올라온 정도. 탑 아래 끝이 이만큼 투명해진다. */
  rise: number;
};

export function sceneFrame(line: Timeline, t: number, light: boolean): SceneFrame {
  const haze = inOutCubic(clamp((t - 0.05) / 0.6));
  const base = (light ? 0.72 : 0.62) * haze;
  const first = line.land[0] ?? 0;
  const grow = line.hit > first ? clamp((t - first) / (line.hit - first)) : 1;
  const flash =
    t > line.hit ? Math.exp(-(t - line.hit) * 2.6) * clamp((t - line.hit) / 0.08) * 0.35 : 0;
  const after = clamp((t - line.hit) / 0.5);
  const reveal = (delay: number) => outCubic(clamp((t - line.up - delay) / 0.5));
  return {
    blur: haze,
    dim: base + (1 - base) * after,
    tint: t < first ? 0 : 0.12 + 0.5 * grow + 0.13 * after,
    cover: 1 - flash,
    title: outCubic(clamp((t - 0.45) / 0.45)),
    copy: reveal(0.45),
    wish: reveal(0.75),
    actions: reveal(1),
    rise: inOutCubic(clamp((t - line.up) / 1.1)),
  };
}
