import { InlineField } from '@/features/onboarding/components/fields/inline-field';
import { CALENDAR_OPTIONS, FIELD_MESSAGES } from '@/features/onboarding/constants';
import type { CalendarType } from '@/features/onboarding/types';
import { getBirthDateStatus, type BirthDateStatus } from '@/features/onboarding/utils/birth-date';
import { formatDateInput } from '@/shared/components/ui/date-field';
import { SegmentedControl } from '@/shared/components/ui/segmented-control';

const ERROR_MESSAGES: Partial<Record<BirthDateStatus, string>> = {
  nonexistent: FIELD_MESSAGES.birthDateNonexistent,
  future: FIELD_MESSAGES.birthDateFuture,
  'out-of-range': FIELD_MESSAGES.birthDateOutOfRange,
};

type BirthDateFieldProps = {
  value: string;
  onChange: (value: string) => void;
  calendarType: CalendarType;
  onCalendarTypeChange: (calendarType: CalendarType) => void;
};

export function BirthDateField({
  value,
  onChange,
  calendarType,
  onCalendarTypeChange,
}: BirthDateFieldProps) {
  const error = ERROR_MESSAGES[getBirthDateStatus(value, calendarType)];
  return (
    <InlineField
      label="생년월일"
      placeholder="2000.01.01"
      value={value}
      onChange={(event) => onChange(formatDateInput(event.target.value))}
      inputMode="numeric"
      autoComplete="bday"
      enterKeyHint="next"
      autoFocus
      invalid={!!error}
      helper={error}
      trailing={
        <SegmentedControl
          aria-label="달력 종류"
          variant="pill"
          options={CALENDAR_OPTIONS}
          value={calendarType}
          onChange={onCalendarTypeChange}
        />
      }
    />
  );
}
