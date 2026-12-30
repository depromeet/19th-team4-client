import type { CSSProperties } from 'react';

import { cn } from '@/shared/utils/cn';

import type { ResultView } from '../../../utils/result-view';
import { CardLines, CardTitle } from '../result-text';
import styles from '../result.module.css';

/** 이보다 낮으면 「덜 보여요」 */
const VISIBLE_FROM = 50;

/** 11-11 주변에 주는 인상 */
export function ImpressionCard({ view }: { view: ResultView['impression'] }) {
  return (
    <>
      <CardTitle eyebrow={view.eyebrow}>{view.title}</CardTitle>
      <ul className="mt-[calc(var(--block-gap)+4px)] mb-[calc(var(--block-gap)+8px)] flex flex-col gap-[calc(var(--block-gap)-2px)]">
        {view.traits.map(({ label, visibility, fieldName }, i) => {
          const visible = visibility !== null && visibility >= VISIBLE_FROM;
          return (
            <li
              key={i}
              className={cn(styles.rise, 'flex flex-col gap-2.5')}
              style={{ '--delay': `${0.4 + i * 0.4}s`, '--rise': '12px' } as CSSProperties}
            >
              <p className="flex justify-between gap-3 text-title-sm">
                {label}
                <span
                  className={cn(
                    'text-body-md leading-6',
                    visible ? 'text-accent-strong' : 'text-label-alternative',
                  )}
                >
                  {visibility === null ? fieldName : visible ? '잘 보여요' : '덜 보여요'}
                </span>
              </p>
              <span aria-hidden className="h-2.5 overflow-hidden rounded-full bg-background-card">
                <span
                  className={cn(
                    styles.bar,
                    'block h-full rounded-full',
                    visible ? 'bg-accent-strong' : 'bg-label-assistive',
                  )}
                  style={
                    {
                      width: `${visibility ?? 0}%`,
                      '--delay': `${0.55 + i * 0.4}s`,
                    } as CSSProperties
                  }
                />
              </span>
            </li>
          );
        })}
      </ul>
      <CardLines lines={view.lines} highlightAt={2.5} />
    </>
  );
}
