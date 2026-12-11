import type { InputHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  /** 입력 칸 오른쪽에 붙일 요소 (예: 양력/음력 Segment) */
  trailing?: ReactNode;
  /** 넘기면 값이 있을 때 지우기 버튼을 보여준다 */
  onClear?: () => void;
  /** 지우기 버튼의 스크린 리더용 이름 */
  clearLabel?: string;
};

/**
 * 56px 높이의 입력 칸 (Figma `Text Field` 의 Field).
 * Focused 는 line-focus 테두리, Error(aria-invalid) 는 status-negative 테두리다.
 */
export function TextField({
  trailing,
  onClear,
  clearLabel = '입력 내용 지우기',
  className,
  value,
  ...props
}: TextFieldProps) {
  const showClear = onClear && value !== undefined && String(value).length > 0;

  return (
    <div
      className={cn(
        'flex h-14 w-full items-center gap-2 overflow-hidden rounded-16 bg-surface-field pr-3 pl-4 ring-inset focus-within:ring-[1.5px] focus-within:ring-line-focus has-aria-invalid:ring-[1.5px] has-aria-invalid:ring-status-negative',
        className,
      )}
    >
      <input
        value={value}
        className="min-w-0 flex-1 bg-transparent text-title-sm text-label-strong caret-accent-cyan outline-none placeholder:text-label-assistive disabled:text-label-disabled disabled:placeholder:text-label-disabled"
        {...props}
      />
      {showClear && (
        <button
          type="button"
          aria-label={clearLabel}
          // 누르는 동안 입력 칸 포커스가 빠지지 않게 해, 지운 뒤 바로 다시 입력할 수 있게 한다
          onMouseDown={(event) => event.preventDefault()}
          onClick={(event) => {
            onClear();
            event.currentTarget.parentElement?.querySelector('input')?.focus();
          }}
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
