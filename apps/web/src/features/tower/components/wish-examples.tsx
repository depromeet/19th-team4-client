import * as m from 'motion/react-m';
import { useId } from 'react';

import { cn } from '@/shared/utils/cn';
import { riseIn } from '@/shared/utils/motion';

type WishExamplesProps = {
  examples: readonly string[];
  value: string;
  onPick: (text: string) => void;
};

/** '이런 소원도 좋아요' 예시 칩 (따로 불러와 도착하면 떠오른다) */
export function WishExamples({ examples, value, onPick }: WishExamplesProps) {
  const labelId = useId();
  if (examples.length === 0) return null;
  return (
    <>
      <m.p {...riseIn(0)} id={labelId} className="mt-5 text-body-sm text-label-alternative">
        이런 소원도 좋아요
      </m.p>
      <ul aria-labelledby={labelId} className="mt-2.5 flex flex-wrap gap-2">
        {examples.map((example, index) => (
          <m.li key={example} {...riseIn(index + 1, { step: 0.04 })}>
            <button
              type="button"
              aria-pressed={value === example}
              onClick={() => onPick(example)}
              className={cn(
                'rounded-full px-3.5 py-[9px] text-body-sm transition-colors',
                value === example
                  ? 'bg-surface-selected text-label-inverse'
                  : 'bg-background-card text-label-normal active:bg-background-card-strong',
              )}
            >
              {example}
            </button>
          </m.li>
        ))}
      </ul>
    </>
  );
}
