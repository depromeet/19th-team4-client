import type { InputHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  /** 입력 칸 오른쪽에 붙일 요소 (예: 양력/음력 SegmentedControl) */
  trailing?: ReactNode;
  /** 넘기면 값이 있을 때 지우기 버튼을 보여준다 */
  onClear?: () => void;
};

/** 56px 높이의 어두운 입력 칸 (Figma `Input box`) */
export function TextField({ trailing, onClear, className, value, ...props }: TextFieldProps) {
  const showClear = onClear && value !== undefined && String(value).length > 0;

  return (
    <div
      className={cn(
        'flex h-14 w-full items-center gap-2 overflow-hidden rounded-2xl bg-field px-4 focus-within:ring-1 focus-within:ring-cream/30',
        className,
      )}
    >
      <input
        value={value}
        className="min-w-0 flex-1 bg-transparent text-base leading-5 font-medium text-cream outline-none placeholder:text-cream/30"
        {...props}
      />
      {showClear && (
        <button
          type="button"
          aria-label="입력 내용 지우기"
          onClick={onClear}
          className="flex size-6 shrink-0 items-center justify-center"
        >
          {/* SF Symbol x.circle.fill 대응 */}
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
            <circle cx="9" cy="9" r="9" fill="currentColor" className="text-white/35" />
            <path
              d="M6.5 6.5l5 5m0-5l-5 5"
              stroke="#191919"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
      {trailing}
    </div>
  );
}
