import { cn } from '@/shared/utils/cn';

type ChoiceOption<T extends string> = { value: T; label: string };

type ChoiceButtonGroupProps<T extends string> = {
  options: ReadonlyArray<ChoiceOption<T>>;
  value: T | null;
  onChange: (value: T) => void;
  'aria-labelledby'?: string;
};

/** 56px 선택 버튼 묶음, 단일 선택 (Figma `Choice Button` Default / Selected) */
export function ChoiceButtonGroup<T extends string>({
  options,
  value,
  onChange,
  ...props
}: ChoiceButtonGroupProps<T>) {
  return (
    <div role="radiogroup" className="flex w-full gap-3" {...props}>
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
              'flex h-14 min-w-0 flex-1 items-center justify-center rounded-2xl text-title-sm font-semibold whitespace-nowrap transition-colors',
              selected
                ? 'bg-surface-selected text-label-inverse'
                : 'bg-surface-card text-label-assistive',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
