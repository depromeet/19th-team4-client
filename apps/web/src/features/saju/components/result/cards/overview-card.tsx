import { useId } from 'react';

import { cn } from '@/shared/utils/cn';

import type { ResultView } from '../../../utils/result-view';
import { monthX, YEAR_CHART, yearCurve, yearCurveStops } from '../../../utils/year-curve';
import { CardLines, CardTitle } from '../result-text';
import styles from '../result.module.css';

const left = (month: number) => `${(monthX(month) / YEAR_CHART.width) * 100}%`;
const top = (y: number) => `${(y / YEAR_CHART.height) * 100}%`;
/** 선이 그 달을 지나가는 때에 맞춰 나타난다. */
const appearAt = (month: number) => ({
  '--delay': `${(0.46 + (1.24 * monthX(month)) / YEAR_CHART.width).toFixed(2)}s`,
});

type BestMonth = ResultView['overview']['best'][number];

/** 두 달 안에 붙은 달은 글자가 겹치므로 한데 묶는다. */
function closeMonths(months: readonly BestMonth[]) {
  const groups: BestMonth[][] = [];
  for (const best of [...months].sort((a, b) => a.month - b.month)) {
    const group = groups.at(-1);
    if (group && best.month - group.at(-1)!.month <= 2) group.push(best);
    else groups.push([best]);
  }
  return groups;
}

/** 11-2 한눈에 보기 */
export function OverviewCard({ view }: { view: ResultView['overview'] }) {
  const gradientId = useId();
  const { path, heights } = yearCurve(view.scores);
  const restMonth = (view.rest.period.startMonth + view.rest.period.endMonth) / 2;
  const restHeight = Math.max(
    ...heights.slice(view.rest.period.startMonth - 1, view.rest.period.endMonth),
  );
  // 가장자리 달은 글자가 화면 밖으로 나가지 않게 안쪽으로 붙인다.
  const restEdge =
    restMonth >= 11 ? 'right-6 items-end' : restMonth <= 2 ? 'left-6 items-start' : null;
  return (
    <>
      <CardTitle eyebrow={view.eyebrow}>{view.title}</CardTitle>
      <div className="relative -mx-6 mt-8 mb-7 aspect-402/190">
        <svg
          aria-hidden
          viewBox={`0 0 ${YEAR_CHART.width} ${YEAR_CHART.height}`}
          className="size-full"
        >
          <linearGradient
            id={gradientId}
            gradientUnits="userSpaceOnUse"
            x1="0"
            x2={YEAR_CHART.width}
            y1="0"
            y2="0"
            className="text-accent-normal"
          >
            {yearCurveStops(
              view.best.map(({ month }) => month),
              view.rest.period,
            ).map(({ offset, opacity }) => (
              <stop key={offset} offset={offset} stopColor="currentColor" stopOpacity={opacity} />
            ))}
          </linearGradient>
          <path
            d={path}
            pathLength={1}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={3}
            strokeLinecap="round"
            className={styles.yearLine}
          />
        </svg>
        {view.best.map(({ month }) => (
          <span
            key={month}
            className={cn(
              styles.fade,
              'absolute size-3.5 -translate-1/2 rounded-full border-3 border-background-normal bg-accent-normal',
            )}
            style={{ left: left(month), top: top(heights[month - 1]!), ...appearAt(month) }}
          />
        ))}
        {closeMonths(view.best).map((months) => {
          const center = (months[0]!.month + months.at(-1)!.month) / 2;
          const height = Math.min(...months.map(({ month }) => heights[month - 1]!));
          return (
            <div
              key={center}
              className={cn(styles.fade, 'absolute')}
              style={{ left: left(center), top: top(height), ...appearAt(center) }}
            >
              <p
                className={cn(
                  'absolute bottom-3.5 flex w-max flex-col items-center',
                  center >= 11
                    ? '-right-2.5'
                    : center <= 1
                      ? '-left-2.5'
                      : 'left-0 -translate-x-1/2',
                )}
              >
                <span className="text-body-sm text-label-alternative">가장 좋은 달</span>
                <span className="text-title-md">{months.map(({ label }) => label).join(', ')}</span>
              </p>
            </div>
          );
        })}
        <p
          className={cn(
            styles.fade,
            'absolute flex w-max flex-col items-center pt-3 text-title-md',
            restEdge ?? '-translate-x-1/2',
          )}
          style={{
            left: restEdge ? undefined : left(restMonth),
            top: top(restHeight),
            ...appearAt(restMonth),
          }}
        >
          {view.rest.label}
          <span className="text-body-sm text-label-alternative">쉬어 갈 달</span>
        </p>
      </div>
      <CardLines lines={view.lines} highlightAt={[1.9, 2.6]} />
    </>
  );
}
