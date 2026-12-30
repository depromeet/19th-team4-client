import type { CSSProperties } from 'react';

import { cn } from '@/shared/utils/cn';

import type { ResultView } from '../../../utils/result-view';
import { CardTitle } from '../result-text';
import styles from '../result.module.css';

const riseAt = (seconds: number, distance: number) =>
  ({ '--delay': `${seconds}s`, '--rise': `${distance}px` }) as CSSProperties;

/** 11-8 취업운 TOP 3 */
export function TopThreeCard({ view }: { view: ResultView['topThree'] }) {
  return (
    <>
      <CardTitle eyebrow={view.eyebrow}>{view.title}</CardTitle>
      <ol className="mt-(--block-gap) flex flex-col gap-[calc(var(--block-gap)+4px)]">
        {view.items.map(({ period, action }, i) => (
          <li key={i} className="flex flex-col gap-1">
            <strong className={cn(styles.rise, 'text-title-lg')} style={riseAt(0.7 + i, 20)}>
              {period}
            </strong>
            <span
              className={cn(styles.body, styles.rise, 'text-label-normal')}
              style={riseAt(1.05 + i, 8)}
            >
              {action}
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}
