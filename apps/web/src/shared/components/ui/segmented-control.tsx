'use client';

import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';

import { cn } from '@/shared/utils/cn';

type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  disabled?: boolean;
};

/** pill 은 입력값 옆에 나란히 두는 60×40 알약 */
type SegmentedVariant = 'choice' | 'segment' | 'pill';

type SegmentedControlProps<T extends string> = {
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T | null;
  onChange: (value: T) => void;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  disabled?: boolean;
  'aria-invalid'?: boolean;
  variant?: SegmentedVariant;
  className?: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  variant = 'choice',
  disabled,
  className,
  ...props
}: SegmentedControlProps<T>) {
  const isSegment = variant === 'segment';
  const selectedIndex = options.findIndex((option) => option.value === value);
  const segmentStep = `calc((100% + var(--segment-gap)) / ${options.length})`;

  return (
    <RadioGroup<T | null>
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        if (next !== null) onChange(next);
      }}
      className={cn(
        'group items-center',
        isSegment
          ? 'relative isolate grid w-fit shrink-0 auto-cols-fr grid-flow-col gap-(--segment-gap) [--segment-gap:calc(var(--spacing)*2)]'
          : variant === 'pill'
            ? 'flex shrink-0 gap-1.5'
            : 'flex gap-3',
        className,
      )}
      {...props}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Radio.Root
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className={cn(
              'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
              'flex items-center justify-center text-center whitespace-nowrap group-aria-invalid:ring-[1.5px] group-aria-invalid:ring-status-negative group-aria-invalid:ring-inset disabled:text-label-disabled aria-disabled:text-label-disabled motion-safe:transition-colors',
              isSegment
                ? 'rounded-full px-2.5 py-1.5 text-caption leading-[1.2] font-semibold tracking-[0.01em]'
                : variant === 'pill'
                  ? 'h-10 w-15 rounded-full text-body-md-strong'
                  : 'h-14 flex-1 rounded-16 text-title-sm',
              selected
                ? cn('text-label-inverse', !isSegment && 'bg-surface-selected')
                : isSegment
                  ? 'bg-background-card-strong text-label-alternative'
                  : 'bg-background-card text-label-assistive',
            )}
          >
            {isSegment ? <span className="relative z-20">{option.label}</span> : option.label}
          </Radio.Root>
        );
      })}
      {isSegment && options.length > 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-10 rounded-full bg-surface-selected motion-safe:transition-[inset-inline-start,opacity] motion-safe:duration-200 motion-safe:ease-out"
          style={{
            width: `calc(${segmentStep} - var(--segment-gap))`,
            insetInlineStart: `calc(${segmentStep} * ${Math.max(0, selectedIndex)})`,
            opacity: selectedIndex < 0 ? 0 : 1,
          }}
        />
      )}
    </RadioGroup>
  );
}
