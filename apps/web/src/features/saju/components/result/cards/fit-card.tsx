import type { CSSProperties } from 'react';

import { cn } from '@/shared/utils/cn';

import type { ResultView } from '../../../utils/result-view';
import { CardTitle } from '../result-text';
import styles from '../result.module.css';

const delay = (seconds: number) => ({ '--delay': `${seconds.toFixed(2)}s` }) as CSSProperties;

function MarkedList({
  items,
  kind,
  startAt,
}: {
  items: string[];
  kind: 'fit' | 'caution';
  startAt: number;
}) {
  return (
    <ul className="flex flex-col gap-4">
      {items.map((item, i) => (
        <li
          key={i}
          className={cn(styles.body, styles.rise, 'flex gap-2.5')}
          style={delay(startAt + i * 0.4)}
        >
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            className={cn(
              styles.pop,
              'mt-0.5 size-5 shrink-0',
              kind === 'fit' ? 'text-accent-strong' : 'text-label-assistive',
            )}
            style={delay(startAt + i * 0.4 + 0.1)}
          >
            <circle cx="10" cy="10" r="10" fill="currentColor" />
            <path
              d={kind === 'fit' ? 'M6 10.4l2.6 2.7 5.5-5.8' : 'M10 5.6v5.2M10 14.1v.1'}
              fill="none"
              strokeWidth={kind === 'fit' ? 2.1 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-static-white"
            />
          </svg>
          {item}
        </li>
      ))}
    </ul>
  );
}

/** 11-9 나에게 맞는 자리 */
export function FitCard({ view }: { view: ResultView['fit'] }) {
  return (
    <>
      <CardTitle eyebrow={view.eyebrow}>{view.title}</CardTitle>
      <div className="mt-(--block-gap) flex flex-col gap-[calc(var(--block-gap)*2-12px)]">
        <MarkedList items={view.fits} kind="fit" startAt={0.6} />
        <div className="flex flex-col gap-4">
          <h3 className={cn(styles.fade, 'text-title-md')} style={delay(2.2)}>
            주의할 점
          </h3>
          <MarkedList items={view.cautions} kind="caution" startAt={2.6} />
        </div>
      </div>
    </>
  );
}
