import type { ComponentPropsWithRef, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type TextFieldProps = ComponentPropsWithRef<'input'> & {
  trailing?: ReactNode;
  /** 넘기면 값이 있고 포커스나 오류 상태일 때 지우기 버튼을 보여준다 */
  onClear?: () => void;
  /** 지우기 버튼의 스크린 리더용 이름 */
  clearLabel?: string;
  /** 포커스가 없어도 값이 있으면 테두리와 지우기 버튼을 보여준다 */
  highlightFilled?: boolean;
  inputClassName?: string;
};

export function TextField({
  trailing,
  onClear,
  clearLabel = '입력 내용 지우기',
  highlightFilled = false,
  inputClassName,
  className,
  value,
  disabled,
  ...props
}: TextFieldProps) {
  const showClear = !disabled && onClear && value !== undefined && String(value).length > 0;

  return (
    <div
      className={cn(
        'group/field flex h-14 w-full items-center gap-2 overflow-hidden rounded-16 bg-background-raised pr-3 pl-4 ring-inset focus-within:ring-[1.5px] focus-within:ring-line-focus has-aria-invalid:ring-[1.5px] has-aria-invalid:ring-status-negative motion-safe:transition-shadow',
        highlightFilled && showClear && 'ring-[1.5px] ring-line-focus',
        className,
      )}
    >
      <input
        value={value}
        disabled={disabled}
        className={cn(
          'min-w-0 flex-1 bg-transparent text-title-sm text-label-strong caret-accent-normal outline-none placeholder:text-label-assistive disabled:cursor-not-allowed disabled:text-label-disabled disabled:placeholder:text-label-disabled',
          inputClassName,
        )}
        {...props}
      />
      {showClear && (
        <button
          type="button"
          aria-label={clearLabel}
          // 누르는 동안 입력창 포커스가 빠지면 버튼이 사라진다
          onPointerDown={(event) => event.preventDefault()}
          onClick={(event) => {
            event.currentTarget.parentElement?.querySelector('input')?.focus();
            onClear();
          }}
          className={cn(
            '-mr-1 size-8 shrink-0 cursor-pointer items-center justify-center rounded-full group-focus-within/field:flex group-has-aria-invalid/field:flex hover:bg-background-card focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-focus motion-safe:transition-colors',
            highlightFilled ? 'flex' : 'hidden',
          )}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 18 18"
            aria-hidden
            className="text-button-pressed/60"
          >
            <circle cx="9" cy="9" r="9" fill="currentColor" />
            <path
              d="M6.5 6.5l5 5m0-5l-5 5"
              stroke="var(--color-background-raised)"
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
