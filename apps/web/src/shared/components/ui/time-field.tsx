'use client';

import { useId, type Ref } from 'react';

import { Check } from './check';
import { Field, FieldHelper } from './field';
import { TextField } from './text-field';

/** 숫자만 남겨 HH:MM 으로 끊는다 */
export function formatTimeInput(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 4)
    .replace(/^(\d{2})(\d)/, '$1:$2');
}

type TimeFieldProps = {
  value: string;
  onChange: (value: string) => void;
  unknown: boolean;
  onUnknownChange: (unknown: boolean) => void;
  error?: string;
  inputRef?: Ref<HTMLInputElement>;
};

export function TimeField({
  value,
  onChange,
  unknown,
  onUnknownChange,
  error,
  inputRef,
}: TimeFieldProps) {
  const id = useId();
  const invalid = !!error && !unknown;
  const helper = unknown ? '시간 없이 분석해요. 일부 풀이가 덜 정확할 수 있어요' : error;
  return (
    <Field label="태어난 시간" htmlFor={id}>
      <TextField
        id={id}
        ref={inputRef}
        className="gap-3 pr-4"
        inputMode="numeric"
        enterKeyHint="next"
        placeholder={unknown ? '--:--' : 'HH:MM'}
        value={unknown ? '' : value}
        onChange={(event) => onChange(formatTimeInput(event.target.value))}
        disabled={unknown}
        aria-invalid={invalid}
        aria-describedby={helper ? id + '-help' : undefined}
        trailing={
          <label className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-0.5 text-body-md-strong text-label-alternative has-checked:text-label-strong motion-safe:transition-colors">
            <Check checked={unknown} onChange={(event) => onUnknownChange(event.target.checked)} />
            시간 모름
          </label>
        }
      />
      {helper && <FieldHelper id={id + '-help'} invalid={invalid} helper={helper} />}
    </Field>
  );
}
