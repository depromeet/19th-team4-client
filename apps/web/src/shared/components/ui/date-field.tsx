'use client';

import { useId, type Ref } from 'react';

import { Field, FieldHelper } from './field';
import { SegmentedControl } from './segmented-control';
import { TextField } from './text-field';

const calendars = [
  { value: 'solar', label: '양력' },
  { value: 'lunar', label: '음력' },
] as const;

type Calendar = (typeof calendars)[number]['value'];

type DateFieldProps = {
  value: string;
  onChange: (value: string) => void;
  calendar: Calendar;
  onCalendarChange: (calendar: Calendar) => void;
  disabled?: boolean;
  error?: string;
  inputRef?: Ref<HTMLInputElement>;
};

export function DateField({
  value,
  onChange,
  calendar,
  onCalendarChange,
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
        inputMode="numeric"
        placeholder="YYYY.MM.DD"
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value
              .replace(/\D/g, '')
              .slice(0, 8)
              .replace(/^(\d{4})(\d)/, '$1.$2')
              .replace(/^(\d{4}\.\d{2})(\d)/, '$1.$2'),
          )
        }
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={error ? id + '-help' : undefined}
        trailing={
          <SegmentedControl
            aria-label="달력 종류"
            variant="segment"
            options={calendars}
            value={calendar}
            onChange={onCalendarChange}
            disabled={disabled}
          />
        }
      />
      {error && <FieldHelper id={id + '-help'} invalid helper={error} />}
    </Field>
  );
}
