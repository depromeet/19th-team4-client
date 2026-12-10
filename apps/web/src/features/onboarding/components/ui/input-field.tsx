'use client';

import { useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';

import { FieldLabel } from '@/features/onboarding/components/ui/field-label';
import { cn } from '@/shared/utils/cn';

type InputFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'> & {
  id: string;
  label: string;
  /** 입력칸 아래 안내 문구. helperOnFocus 면 포커스 중에만 보여준다 */
  helper?: string;
  helperOnFocus?: boolean;
  /** 오류 문구. 있으면 테두리·안내 문구를 오류 색으로 바꾼다 */
  error?: string | null;
  /** 안내 줄 오른쪽 글자 수 (예: 3/10) */
  counter?: string;
  /** 넘기면 포커스 중이고 값이 있을 때 지우기 버튼을 보여준다 */
  onClear?: () => void;
  /** 입력칸 안쪽 오른쪽 요소 (양력/음력 칩, 시간 모름 체크 등) */
  trailing?: ReactNode;
  /** 오른쪽 안쪽 여백 (Figma: 이름 12px · 생년월일 8px · 태어난 시간 16px) */
  paddingRight?: 'pr-2' | 'pr-3' | 'pr-4';
};

/**
 * 라벨 + 56px 입력칸 + 안내 줄 (Figma `Text Field`, `Date Field`, `Time Field`).
 * Default / Focused / Filled / Error / Disabled 상태를 표현한다.
 */
export function InputField({
  id,
  label,
  helper,
  helperOnFocus = false,
  error,
  counter,
  onClear,
  trailing,
  paddingRight = 'pr-3',
  value,
  onFocus,
  onBlur,
  ...inputProps
}: InputFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  const hasValue = value !== undefined && String(value).length > 0;
  const showClear = Boolean(onClear) && isFocused && hasValue;
  const helperText = error || (helper && (!helperOnFocus || isFocused) ? helper : null);
  const helperId = `${id}-helper`;

  return (
    <div className="flex w-full flex-col gap-2">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div
        className={cn(
          'flex h-14 w-full items-center gap-2 overflow-hidden rounded-2xl bg-surface-field pl-4',
          paddingRight,
          error && 'shadow-[inset_0_0_0_1.5px_var(--color-status-negative)]',
        )}
      >
        <input
          ref={inputRef}
          id={id}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={helperText ? helperId : undefined}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          className="h-full min-w-0 flex-1 bg-transparent text-title-sm font-semibold text-label-strong caret-label-strong outline-none placeholder:text-label-assistive disabled:text-label-disabled disabled:placeholder:text-label-disabled"
          {...inputProps}
        />
        {showClear && (
          <button
            type="button"
            aria-label={`${label} 지우기`}
            // 버튼을 누르는 동안 입력칸 포커스가 빠지지 않게 해 지운 뒤 바로 다시 입력할 수 있게 한다
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              onClear?.();
              inputRef.current?.focus();
            }}
            className="flex size-6 shrink-0 items-center justify-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG 아이콘 */}
            <img src="/images/onboarding/clear.svg" alt="" aria-hidden width={17} height={17} />
          </button>
        )}
        {trailing}
      </div>
      {helperText && (
        <div
          id={helperId}
          className={cn(
            'flex w-full items-center gap-1 text-caption',
            error ? 'text-status-negative' : 'text-label-assistive',
          )}
        >
          <p className="min-w-0 flex-1">{helperText}</p>
          {counter && <p className="shrink-0 whitespace-nowrap">{counter}</p>}
        </div>
      )}
    </div>
  );
}
