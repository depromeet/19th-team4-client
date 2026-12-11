'use client';

import { useState, type InputHTMLAttributes, type ReactNode } from 'react';

import { Field, FieldHelper } from '@/shared/components/ui/field';
import { TextField } from '@/shared/components/ui/text-field';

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
 * 온보딩 입력 항목. 공용 Field·TextField·FieldHelper 를 묶고,
 * 포커스 중에만 보이는 안내 문구·지우기 버튼 같은 온보딩 동작을 더한다.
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
  onFocus,
  onBlur,
  ...inputProps
}: InputFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  const helperText = error || (helper && (!helperOnFocus || isFocused) ? helper : null);
  const helperId = `${id}-helper`;

  return (
    <Field label={label} htmlFor={id}>
      <TextField
        id={id}
        className={paddingRight}
        trailing={trailing}
        onClear={isFocused ? onClear : undefined}
        clearLabel={`${label} 지우기`}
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
        {...inputProps}
      />
      {helperText && (
        <FieldHelper id={helperId} helper={helperText} counter={counter} invalid={Boolean(error)} />
      )}
    </Field>
  );
}
