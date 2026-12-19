import type { Element } from '@moun/api';

import { ELEMENT_NAME, ELEMENT_ORDER } from '@/shared/utils/element';
import { cn } from '@/shared/utils/cn';

/** 오행 분포 (Figma `360:3062`). 가장 많은 기운은 강조색으로, 없는 기운은 이름과 개수를 밝게 표시한다. */
export function ElementBars({
  counts,
  lacking,
}: {
  counts: Partial<Record<Element, number>>;
  lacking: Element;
}) {
  const max = Math.max(...ELEMENT_ORDER.map((element) => counts[element] ?? 0));
  // 기본 4칸, 더 많은 기운이 있으면 그만큼 늘린다.
  const segments = Math.max(4, max);
  return (
    <ul aria-label="오행 분포" className="flex gap-2.5">
      {ELEMENT_ORDER.map((element) => {
        const count = counts[element] ?? 0;
        const isLacking = element === lacking;
        const isDominant = count === max && count > 0;
        return (
          <li key={element} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <div aria-hidden className="flex w-full flex-col-reverse gap-1">
              {Array.from({ length: segments }, (_, index) => (
                <div
                  key={index}
                  className={cn(
                    'h-3 rounded-sm',
                    index < count
                      ? isDominant
                        ? 'bg-accent-normal'
                        : 'bg-label-alternative'
                      : isLacking
                        ? 'bg-background-card'
                        : 'bg-background-card-strong',
                  )}
                />
              ))}
            </div>
            <span
              className={cn(
                'mt-2.5 text-body-sm',
                isLacking ? 'text-label-strong' : 'text-label-alternative',
              )}
            >
              {ELEMENT_NAME[element]}
            </span>
            <span
              className={cn(
                'text-caption',
                isLacking ? 'text-label-strong' : 'text-label-assistive',
              )}
            >
              {count}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
