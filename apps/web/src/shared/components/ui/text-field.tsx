import type { InputHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  /** 입력 칸 오른쪽에 붙일 요소 (예: 양력/음력 Segment) */
  trailing?: ReactNode;
  /** 넘기면 값이 있을 때 지우기 버튼을 보여준다 */
  onClear?: () => void;
};

/**
 * 56px 높이의 입력 칸 (Figma `Text Field` 의 Field).
 * Focused 는 line-focus 테두리, Error(aria-invalid) 는 status-negative 테두리다.
 */
export function TextField({ trailing, onClear, className, value, ...props }: TextFieldProps) {
  const showClear = onClear && value !== undefined && String(value).length > 0;

  return (
    <div
      className={cn(
        'flex h-14 w-full items-center gap-2 overflow-hidden rounded-16 bg-surface-field pr-3 pl-4 focus-within:ring-[1.5px] focus-within:ring-line-focus focus-within:ring-inset has-aria-invalid:ring-[1.5px] has-aria-invalid:ring-status-negative has-aria-invalid:ring-inset',
        className,
      )}
    >
      <input
        value={value}
        className="min-w-0 flex-1 bg-transparent text-title-sm text-label-strong caret-accent-cyan outline-none placeholder:text-label-assistive"
        {...props}
      />
      {showClear && (
        <button
          type="button"
          aria-label="입력 내용 지우기"
          onClick={onClear}
          className="flex size-6 shrink-0 items-center justify-center"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 18 18"
            aria-hidden
            className="text-neutral-400/60"
          >
            <circle cx="9" cy="9" r="9" fill="currentColor" />
            <path
              d="M6.5 6.5l5 5m0-5l-5 5"
              stroke="var(--color-surface-field)"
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
