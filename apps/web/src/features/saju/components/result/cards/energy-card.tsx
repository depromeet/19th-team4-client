import type { CSSProperties } from 'react';

import { cn } from '@/shared/utils/cn';

import type { ResultView } from '../../../utils/result-view';
import { CardLines, CardTitle } from '../result-text';
import styles from '../result.module.css';

type EnergyCardProps = {
  view: ResultView['pastEnergy'] | ResultView['targetEnergy'];
  name: string;
  spoken?: boolean;
};

/** 11-4 올해의 기운, 11-6 내년의 기운 */
export function EnergyCard({ view, name, spoken }: EnergyCardProps) {
  return (
    <>
      <CardTitle eyebrow={view.eyebrow}>{view.title}</CardTitle>
      <ul className="my-(--block-gap) flex flex-col gap-2">
        {view.elements.map(({ element, meaning }, i) => (
          <li
            key={i}
            className={cn(
              styles.element,
              'flex min-h-16 items-center gap-3 rounded-full bg-background-card px-3 py-2 not-dark:in-data-tone:bg-static-white/45',
            )}
            style={{ '--i': i } as CSSProperties}
          >
            <span
              className={cn(
                styles.elementMark,
                'grid min-h-9 max-w-3/5 min-w-9 shrink-0 place-items-center rounded-full bg-background-normal text-body-md-strong',
              )}
            >
              {element}
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-caption text-label-alternative">{name}에게는</span>
              <span className="text-body-md-strong">{meaning}</span>
            </span>
          </li>
        ))}
      </ul>
      <CardLines lines={view.lines} spoken={spoken} />
    </>
  );
}
