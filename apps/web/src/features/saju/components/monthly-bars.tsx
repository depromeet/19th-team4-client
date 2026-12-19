import { cn } from '@/shared/utils/cn';

type MonthlyBarsProps = {
  /** 1월부터 12월까지의 점수 (0~100) */
  values: readonly number[];
  /** 강조할 달 (1~12) */
  highlightMonth: number;
  /** strong: 낮은 달 강조(지난 한 해), accent: 높은 달 강조(내년 흐름) */
  tone: 'strong' | 'accent';
  'aria-label': string;
  className?: string;
};

/** 월별 점수 막대그래프. 강조한 달은 색을 바꾸고, accent 일 때는 라벨에 '월'을 붙인다. */
export function MonthlyBars({
  values,
  highlightMonth,
  tone,
  'aria-label': label,
  className,
}: MonthlyBarsProps) {
  return (
    <figure aria-label={label} className={cn('flex items-end gap-1.5', className)}>
      {values.map((value, index) => {
        const month = index + 1;
        const highlighted = month === highlightMonth;
        const accentLabel = highlighted && tone === 'accent';
        return (
          <div key={month} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <div className="flex h-20 w-full items-end">
              <div
                className={cn(
                  'w-full rounded-sm',
                  !highlighted
                    ? 'bg-label-disabled'
                    : tone === 'accent'
                      ? 'bg-accent-normal'
                      : 'bg-label-strong',
                )}
                style={{ height: `${Math.min(Math.max(value, 0), 100)}%` }}
              />
            </div>
            <span
              aria-hidden
              className={cn(
                'text-caption whitespace-nowrap',
                accentLabel ? 'text-accent-normal' : 'text-label-assistive',
              )}
            >
              {accentLabel ? `${month}월` : month}
            </span>
            <span className="sr-only">
              {month}월 {value}점
              {highlighted && (tone === 'accent' ? ' (가장 높음)' : ' (가장 낮음)')}
            </span>
          </div>
        );
      })}
    </figure>
  );
}
