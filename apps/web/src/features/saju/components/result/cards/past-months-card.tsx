import type { CSSProperties } from 'react';

import { cn } from '@/shared/utils/cn';

import type { ResultView } from '../../../utils/result-view';
import { CardLines, CardTitle } from '../result-text';
import styles from '../result.module.css';

/** 11-3 올해 월별 운세 */
export function PastMonthsCard({ view }: { view: ResultView['pastMonths'] }) {
  const { lowMonths, bestPeriod } = view;
  return (
    <>
      <CardTitle eyebrow={view.eyebrow}>{view.title}</CardTitle>
      <div className="my-(--block-gap) flex flex-col gap-2">
        <ol className="grid grid-cols-6 gap-2">
          {Array.from({ length: 12 }, (_, i) => {
            const month = i + 1;
            const kind = lowMonths?.includes(month)
              ? 'low'
              : month >= bestPeriod.startMonth && month <= bestPeriod.endMonth
                ? 'good'
                : undefined;
            return (
              <li
                key={month}
                data-kind={kind}
                className={cn(
                  styles.month,
                  'grid aspect-square place-items-center rounded-16 bg-background-card text-title-sm text-label-assistive tabular-nums',
                )}
                style={{ '--i': i } as CSSProperties}
              >
                {month}
                <span className="sr-only">
                  월{kind && (kind === 'low' ? ' 힘든 달' : ' 순조로운 달')}
                </span>
              </li>
            );
          })}
        </ol>
        {!lowMonths && <p className="text-body-sm">{view.lowMonthsFieldName}</p>}
      </div>
      <CardLines lines={view.lines} highlightAt={[1.15, 2.4]} />
    </>
  );
}
