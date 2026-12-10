'use client';

import { cn } from '@/shared/utils/cn';

type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

type SegmentedSize = 'lg' | 'sm';

type SegmentedControlProps<T extends string> = {
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T | null;
  onChange: (value: T) => void;
  /** 그룹 이름 (보이는 라벨이 없을 때 스크린 리더용) */
  'aria-label'?: string;
  /** lg: 48px 높이의 넓은 선택지 (Figma `Field / 성별`) / sm: 작은 알약형 칩 (Figma 양력·음력 `Component 18/19`) */
  size?: SegmentedSize;
  className?: string;
};

const SIZE_CLASS: Record<SegmentedSize, { group: string; item: string }> = {
  lg: {
    group: 'gap-2.5',
    item: 'h-12 flex-1 rounded-2xl text-sm font-semibold',
  },
  sm: {
    group: 'gap-2',
    item: 'rounded-full px-2.5 py-1.5 text-xs leading-[1.2] font-semibold tracking-[0.12px]',
  },
};

const UNSELECTED_CLASS: Record<SegmentedSize, string> = {
  lg: 'bg-field text-white/35',
  sm: 'bg-white/7 text-cream/50',
};

/** 여러 선택지 중 하나를 고르는 버튼 묶음. 선택된 항목은 아이보리 배경으로 표시한다. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'lg',
  className,
  ...props
}: SegmentedControlProps<T>) {
  const sizeClass = SIZE_CLASS[size];

  return (
    <div
      role="radiogroup"
      className={cn('flex items-center', sizeClass.group, className)}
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
              sizeClass.item,
              selected ? 'bg-ivory text-ink' : UNSELECTED_CLASS[size],
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
