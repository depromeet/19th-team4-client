/** Figma 11-2 그래프 상자 (402×190). 1월과 12월은 화면 가장자리에서 조금 안쪽에 놓인다. */
export const YEAR_CHART = { width: 402, height: 190 } as const;
const MONTH_STEP = 30.37;
const TOP = 53.9;
const BOTTOM = 142.6;
/** 점수 차이가 이보다 작으면 굴곡을 그만큼 낮춘다. */
const MIN_SPREAD = 20;

export const monthX = (month: number) => 3.6 + MONTH_STEP * month;

/** 고른 간격의 점들을 꺾이는 곳 없이 잇는 곡선 (자연 3차 스플라인 → 베지어) */
function smoothPath(startX: number, step: number, ys: readonly number[]) {
  const last = ys.length - 1;
  // 점마다의 기울기를 이웃한 점과 함께 푼다. (삼중 대각 행렬)
  const weights = ys.map((_, i) => (i === 0 || i === last ? 2 : 4));
  const slopes = ys.map((y, i) => 3 * ((ys[i + 1] ?? y) - (ys[i - 1] ?? y)));
  for (let i = 1; i <= last; i++) {
    const ratio = 1 / weights[i - 1]!;
    weights[i]! -= ratio;
    slopes[i]! -= ratio * slopes[i - 1]!;
  }
  for (let i = last; i >= 0; i--) slopes[i] = (slopes[i]! - (slopes[i + 1] ?? 0)) / weights[i]!;

  const curve = ys
    .map((y, i) => {
      const x = startX + step * i;
      const points = [
        x - (step * 2) / 3,
        (ys[i - 1] ?? 0) + (slopes[i - 1] ?? 0) / 3,
        x - step / 3,
        y - slopes[i]! / 3,
        x,
        y,
      ];
      return (i === 0 ? 'L' : 'C') + (i === 0 ? [x, y] : points).map((v) => v.toFixed(1)).join(' ');
    })
    .join('');
  // 양 끝은 화면 밖까지 곧게 잇는다.
  const endX = startX + step * (last + 1);
  return `M${startX - step} ${ys[0]! - slopes[0]!}${curve}L${endX} ${ys[last]! + slopes[last]!}`;
}

/** 월별 점수(1월부터)를 이은 선과 달마다의 높이. 양옆은 화면 밖까지 이어 그린다. */
export function yearCurve(scores: readonly number[]) {
  const max = Math.max(...scores);
  const min = Math.min(...scores);
  const spread = Math.max(max - min, MIN_SPREAD);
  const top = (max + min) / 2 + spread / 2;
  const heights = scores.map((score) => TOP + ((top - score) / spread) * (BOTTOM - TOP));
  const first = heights[0]!;
  const last = heights.at(-1)!;
  const before = first + (first - (heights[1] ?? first)) * 0.5;
  const after = last + ((heights.at(-2) ?? last) - last) * 0.6;
  const path = smoothPath(monthX(0), MONTH_STEP, [before, ...heights, after]);
  return { path, heights };
}

type Period = { startMonth: number; endMonth: number };

/** 좋은 달에서 진해지고 쉬어 갈 달에서 옅어지는 선의 투명도. offset 은 0–1 */
export function yearCurveStops(bestMonths: readonly number[], rest: Period | null) {
  const stops = new Map<number, number>([
    [1, 0.45],
    [12, 0.45],
  ]);
  if (rest) {
    // 옅어지기 시작하는 곳. 좋은 달이 바로 앞에 있으면 그 달에서 바로 옅어진다.
    const fade = rest.startMonth - 1.6;
    if (fade > 1 && !bestMonths.some((month) => month >= fade && month < rest.startMonth))
      stops.set(fade, 0.6);
    stops.set(rest.startMonth, 0.16);
    stops.set(rest.endMonth, 0.16);
  }
  for (const month of bestMonths) stops.set(month, 1);
  return [...stops]
    .sort(([a], [b]) => a - b)
    .map(([month, opacity]) => ({ offset: monthX(month) / YEAR_CHART.width, opacity }));
}
