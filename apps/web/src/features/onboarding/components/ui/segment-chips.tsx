import { cn } from '@/shared/utils/cn';

type SegmentOption<T extends string> = { value: T; label: string };

type SegmentChipsProps<T extends string> = {
  options: ReadonlyArray<SegmentOption<T>>;
  value: T;
  onChange: (value: T) => void;
  'aria-label': string;
};

/** 입력칸 안 작은 알약형 선택 칩 (Figma `Segment`: 선택 #EBECEE + 진한 글자 / 미선택 흰색 7% + 크림 50%) */
export function SegmentChips<T extends string>({
  options,
  value,
  onChange,
  ...props
}: SegmentChipsProps<T>) {
  return (
    <div role="radiogroup" className="flex shrink-0 gap-2" {...props}>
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
              'rounded-full px-2.5 py-1.5 text-xs leading-[1.2] font-semibold tracking-[0.12px] whitespace-nowrap transition-colors',
              selected ? 'bg-surface-selected text-label-inverse' : 'bg-white/7 text-cream-100/50',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
