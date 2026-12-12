export type Point = { x: number; y: number };

/** 범위를 벗어난 index 는 계산 오류이므로 바로 알린다 */
function at<T>(items: readonly T[], index: number): T {
  const item = items[index];
  if (item === undefined) throw new RangeError(`index ${index} 가 범위를 벗어났습니다.`);
  return item;
}

/** 점마다의 기울기 (Fritsch–Carlson). 점 사이에서 곡선이 튀어 오르거나 꺼지지 않게 한다 */
function getMonotoneTangents(points: readonly Point[]): number[] {
  const deltas = points.slice(1).map((end, i) => {
    const start = at(points, i);
    return (end.y - start.y) / (end.x - start.x);
  });

  const tangents = points.map((_, i) => {
    if (i === 0) return at(deltas, 0);
    if (i === points.length - 1) return at(deltas, i - 1);
    const before = at(deltas, i - 1);
    const after = at(deltas, i);
    return before * after <= 0 ? 0 : (before + after) / 2;
  });

  deltas.forEach((delta, i) => {
    if (delta === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
      return;
    }
    const a = at(tangents, i) / delta;
    const b = at(tangents, i + 1) / delta;
    const sum = a * a + b * b;
    if (sum > 9) {
      const tau = 3 / Math.sqrt(sum);
      tangents[i] = tau * a * delta;
      tangents[i + 1] = tau * b * delta;
    }
  });

  return tangents;
}

/**
 * x 가 증가하는 점들을 지나는 부드러운 곡선.
 * - path: SVG path d (3차 베지어)
 * - getY: 곡선 위 임의의 x 에서의 y ('지금' 점을 곡선 위에 올릴 때 사용)
 */
export function createMonotoneCurve(points: readonly Point[]) {
  if (points.length < 2) {
    throw new Error('곡선을 그리려면 점이 2개 이상 필요합니다.');
  }

  const tangents = getMonotoneTangents(points);
  const intervals = points.slice(1).map((end, i) => ({
    start: at(points, i),
    end,
    startTangent: at(tangents, i),
    endTangent: at(tangents, i + 1),
  }));

  const first = at(points, 0);
  const curves = intervals.map(({ start, end, startTangent, endTangent }) => {
    const third = (end.x - start.x) / 3;
    return `C ${start.x + third} ${start.y + startTangent * third} ${end.x - third} ${end.y - endTangent * third} ${end.x} ${end.y}`;
  });
  const path = `M ${first.x} ${first.y} ${curves.join(' ')}`;

  const getY = (x: number): number => {
    const last = at(points, points.length - 1);
    if (x <= first.x) return first.y;
    if (x >= last.x) return last.y;

    const interval = intervals.find(({ end }) => x <= end.x) ?? at(intervals, intervals.length - 1);
    const { start, end, startTangent, endTangent } = interval;
    const h = end.x - start.x;
    const s = (x - start.x) / h;
    // 3차 에르미트 보간 (베지어 경로와 같은 곡선)
    return (
      (2 * s ** 3 - 3 * s ** 2 + 1) * start.y +
      (s ** 3 - 2 * s ** 2 + s) * h * startTangent +
      (-2 * s ** 3 + 3 * s ** 2) * end.y +
      (s ** 3 - s ** 2) * h * endTangent
    );
  };

  return { path, getY };
}
