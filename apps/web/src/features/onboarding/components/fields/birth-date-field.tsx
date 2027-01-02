import { InlineField } from '@/features/onboarding/components/fields/inline-field';
import { CALENDAR_OPTIONS, FIELD_MESSAGES } from '@/features/onboarding/constants';
import type { CalendarType } from '@/features/onboarding/types';
import { getBirthDateStatus, type BirthDateStatus } from '@/features/onboarding/utils/birth-date';
import { formatDigits } from '@/features/onboarding/utils/digit-field';
import { formatDateInput } from '@/shared/utils/digit-input';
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
  return (
    <InlineField
      label="생년월일"
      placeholder="2000.01.01"
      value={value}
      onChange={(event) => onChange(formatDigits(event, formatDateInput))}
      inputMode="numeric"
      autoComplete="off"
      enterKeyHint="next"
      error={ERROR_MESSAGES[getBirthDateStatus(value, calendarType)]}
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
