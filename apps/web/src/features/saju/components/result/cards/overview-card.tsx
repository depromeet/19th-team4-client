import { type CSSProperties, useId } from 'react';

import { cn } from '@/shared/utils/cn';

import type { ResultView } from '../../../utils/result-view';
import { monthX, YEAR_CHART, yearCurve, yearCurveStops } from '../../../utils/year-curve';
import { CardLines, CardTitle } from '../result-text';
import styles from '../result.module.css';

const left = (month: number) => `${(monthX(month) / YEAR_CHART.width) * 100}%`;
const top = (y: number) => `${(y / YEAR_CHART.height) * 100}%`;
/** 선이 그 달을 지나가는 때에 맞춰 나타난다. */
const appearAt = (month: number) =>
  ({
    '--delay': `${(0.46 + (1.24 * monthX(month)) / YEAR_CHART.width).toFixed(2)}s`,
  }) as CSSProperties;

/** 11-2 한눈에 보기 */
export function OverviewCard({ view }: { view: ResultView['overview'] }) {
  const gradientId = useId();
  const { path, heights } = yearCurve(view.scores);
  const restMonth = (view.rest.period.startMonth + view.rest.period.endMonth) / 2;
  const restHeight = Math.max(
    ...heights.slice(view.rest.period.startMonth - 1, view.rest.period.endMonth),
  );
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
        {view.best.map(({ month, label }) => {
          const place = { left: left(month), top: top(heights[month - 1]!), ...appearAt(month) };
          return (
            <div key={month} className={cn(styles.fade, 'absolute')} style={place}>
              <span className="absolute size-3.5 -translate-1/2 rounded-full border-3 border-background-normal bg-accent-normal" />
              <p
                className={cn(
                  'absolute bottom-3.5 flex w-max flex-col items-center',
                  // 가장자리 달은 글자가 화면 밖으로 나가지 않게 안쪽으로 붙인다.
                  month >= 11 ? '-right-2.5' : month <= 1 ? '-left-2.5' : 'left-0 -translate-x-1/2',
                )}
              >
                <span className="text-body-sm text-label-alternative">가장 좋은 달</span>
                <span className="text-title-md">{label}</span>
              </p>
            </div>
          );
        })}
        <p
          className={cn(
            styles.fade,
            'absolute flex w-max flex-col items-center pt-3 text-title-md',
            restMonth >= 11
              ? 'right-6 items-end'
              : restMonth <= 2
                ? 'left-6 items-start'
                : '-translate-x-1/2',
          )}
          style={{
            left: restMonth > 2 && restMonth < 11 ? left(restMonth) : undefined,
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
