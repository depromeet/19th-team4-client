'use client';

import { cn } from '@/shared/utils/cn';

type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

type SegmentedVariant = 'choice' | 'segment';

type SegmentedControlProps<T extends string> = {
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T | null;
  onChange: (value: T) => void;
  /** 그룹 이름 (보이는 라벨이 없을 때 스크린 리더용) */
  'aria-label'?: string;
  /** 보이는 라벨이 있을 때 그 요소 id */
  'aria-labelledby'?: string;
  /** choice: 56px 높이의 넓은 선택지 (Figma `Choice Button`) / segment: 작은 알약형 칩 (Figma `Segment`, 양력/음력) */
  variant?: SegmentedVariant;
  className?: string;
};

const VARIANT_CLASS: Record<SegmentedVariant, { group: string; item: string; unselected: string }> =
  {
    choice: {
      group: 'gap-2.5',
      item: 'h-14 flex-1 rounded-16 text-title-sm',
      unselected: 'bg-surface-card text-label-assistive',
    },
    segment: {
      group: 'gap-2',
      item: 'rounded-full px-2.5 py-1.5 text-body-sm font-semibold',
      unselected: 'bg-surface-card-strong text-label-alternative',
    },
  };

/** 여러 선택지 중 하나를 고르는 버튼 묶음. 선택된 항목은 surface-selected 배경이다. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  variant = 'choice',
  className,
  ...props
}: SegmentedControlProps<T>) {
  const variantClass = VARIANT_CLASS[variant];

  return (
    <div
      role="radiogroup"
      className={cn('flex items-center', variantClass.group, className)}
      {...props}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex items-center justify-center text-center whitespace-nowrap transition-colors',
              variantClass.item,
              selected ? 'bg-surface-selected text-label-inverse' : variantClass.unselected,
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
