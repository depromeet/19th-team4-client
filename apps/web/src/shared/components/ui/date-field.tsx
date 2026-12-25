'use client';

import { useId, type Ref } from 'react';

import { Field, FieldHelper } from './field';
import { SegmentedControl } from './segmented-control';
import { TextField } from './text-field';

const calendars = [
  { value: 'SOLAR', label: '양력' },
  { value: 'LUNAR', label: '음력' },
] as const;

/** 숫자만 남겨 YYYY.MM.DD 로 끊는다 */
export function formatDateInput(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 8)
    .replace(/^(\d{4})(\d)/, '$1.$2')
    .replace(/^(\d{4}\.\d{2})(\d)/, '$1.$2');
}

type CalendarType = (typeof calendars)[number]['value'];

type DateFieldProps = {
  value: string;
  onChange: (value: string) => void;
  calendarType: CalendarType;
  onCalendarTypeChange: (calendarType: CalendarType) => void;
  disabled?: boolean;
  error?: string;
  inputRef?: Ref<HTMLInputElement>;
};

export function DateField({
  value,
  onChange,
  calendarType,
  onCalendarTypeChange,
  disabled,
  error,
  inputRef,
}: DateFieldProps) {
  const id = useId();
  return (
    <Field label="생년월일" htmlFor={id}>
      <TextField
        id={id}
        ref={inputRef}
        className="pr-2"
        inputMode="numeric"
        autoComplete="bday"
        enterKeyHint="next"
        placeholder="YYYY.MM.DD"
        value={value}
        onChange={(event) => onChange(formatDateInput(event.target.value))}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={error ? id + '-help' : undefined}
        trailing={
          <SegmentedControl
            aria-label="달력 종류"
            variant="segment"
            options={calendars}
            value={calendarType}
            onChange={onCalendarTypeChange}
            disabled={disabled}
          />
        }
      />
      {error && <FieldHelper id={id + '-help'} invalid helper={error} />}
    </Field>
  );
}
