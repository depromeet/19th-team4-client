import { CONCERN_OPTIONS } from '@/features/onboarding/constants';
import type { ConcernCategory } from '@/features/onboarding/types';
import { cn } from '@/shared/utils/cn';

type ConcernFieldProps = {
  value: ConcernCategory | null;
  onChange: (value: ConcernCategory) => void;
};

/** 고민 분야 2열 카드, 단일 선택 (Figma `Option Card` Default / Selected / Pressed) */
export function ConcernField({ value, onChange }: ConcernFieldProps) {
  return (
    <div role="radiogroup" aria-label="고민 분야" className="grid grid-cols-2 gap-2.5">
      {CONCERN_OPTIONS.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex h-20 min-w-0 flex-col items-start justify-center gap-1 rounded-2xl px-4 text-left whitespace-nowrap transition-[background-color,opacity] active:opacity-80',
              selected ? 'bg-surface-selected text-label-inverse' : 'bg-surface-card',
            )}
          >
            <span className={cn('text-title-sm font-semibold', !selected && 'text-label-strong')}>
              {option.title}
            </span>
            <span className={cn('text-body-sm font-medium', !selected && 'text-label-assistive')}>
              {option.description}
            </span>
          </button>
        );
      })}
    </div>
  );
}
