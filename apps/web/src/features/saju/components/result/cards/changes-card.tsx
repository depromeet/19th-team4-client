import { cn } from '@/shared/utils/cn';

import type { ResultView } from '../../../utils/result-view';
import { CardLines, CardTitle } from '../result-text';
import styles from '../result.module.css';

/** 11-7 내년에 달라질 것 */
export function ChangesCard({ view }: { view: ResultView['changes'] }) {
  return (
    <>
      <CardTitle eyebrow={view.eyebrow}>{view.title}</CardTitle>
      <dl className={styles.rows}>
        {view.items.map(({ label, from, to }, i) => (
          <div
            key={i}
            className="grid grid-cols-[52px_1fr]"
            style={{ '--delay': `${0.45 + i * 0.75}s` }}
          >
            <dt className="pt-[3px] text-body-sm text-label-alternative">{label}</dt>
            <dd>
              <s className={cn(styles.strike, 'text-title-sm font-medium no-underline')}>{from}</s>
              <strong
                className={cn(styles.rise, 'block pt-1 text-title-lg')}
                style={{ '--delay': `${0.8 + i * 0.75}s`, '--rise': '8px' }}
              >
                {to}
              </strong>
            </dd>
          </div>
        ))}
      </dl>
      <CardLines lines={view.lines} highlightAt={2.9} />
    </>
  );
}
