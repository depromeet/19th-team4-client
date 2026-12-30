import type { CSSProperties } from 'react';

import { cn } from '@/shared/utils/cn';

import type { ResultView } from '../../../utils/result-view';
import { CardLines, CardTitle } from '../result-text';
import styles from '../result.module.css';

/** 11-7 내년에 달라질 것 */
export function ChangesCard({ view }: { view: ResultView['changes'] }) {
  return (
    <>
      <CardTitle eyebrow={view.eyebrow}>{view.title}</CardTitle>
      <dl className="mt-[calc(var(--block-gap)+4px)] mb-[calc(var(--block-gap)+8px)] flex flex-col gap-[calc(var(--block-gap)-2px)]">
        {view.items.map(({ label, from, to }, i) => (
          <div
            key={i}
            className="grid grid-cols-[52px_1fr]"
            style={{ '--delay': `${0.45 + i * 0.75}s` } as CSSProperties}
          >
            <dt className="pt-[3px] text-body-sm text-label-alternative">{label}</dt>
            <dd>
              <s className={cn(styles.body, styles.strike, 'no-underline')}>{from}</s>
              <span className="block pt-1">
                <strong
                  className={cn(styles.rise, 'block text-title-lg')}
                  style={{ '--delay': `${0.8 + i * 0.75}s`, '--rise': '8px' } as CSSProperties}
                >
                  {to}
                </strong>
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <CardLines lines={view.lines} highlightAt={2.9} />
    </>
  );
}
