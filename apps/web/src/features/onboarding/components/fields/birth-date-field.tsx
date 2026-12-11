import { InputField } from '@/features/onboarding/components/ui/input-field';
import { CALENDAR_OPTIONS, FIELD_MESSAGES } from '@/features/onboarding/constants';
import type { CalendarType } from '@/features/onboarding/types';
import {
  formatBirthDateInput,
  getBirthDateStatus,
  type BirthDateStatus,
} from '@/features/onboarding/utils/birth-date';
import { SegmentedControl } from '@/shared/components/ui/segmented-control';

const ERROR_MESSAGES: Partial<Record<BirthDateStatus, string>> = {
  nonexistent: FIELD_MESSAGES.birthDateNonexistent,
  future: FIELD_MESSAGES.birthDateFuture,
  'out-of-range': FIELD_MESSAGES.birthDateOutOfRange,
};

type BirthDateFieldProps = {
  value: string;
  calendarType: CalendarType;
  onChange: (value: string) => void;
  onCalendarTypeChange: (value: CalendarType) => void;
};

/** 생년월일 입력 (숫자 8자리 → YYYY.MM.DD 자동 포맷) + 양력/음력 칩 */
export function BirthDateField({
  value,
  calendarType,
  onChange,
  onCalendarTypeChange,
}: BirthDateFieldProps) {
  const error = ERROR_MESSAGES[getBirthDateStatus(value, calendarType)] ?? null;

  return (
    <InputField
      id="onboarding-birth-date"
      label="생년월일"
      value={value}
      onChange={(e) => onChange(formatBirthDateInput(e.target.value))}
      inputMode="numeric"
      placeholder="YYYY.MM.DD"
      maxLength={10}
      autoComplete="bday"
      enterKeyHint="next"
      error={error}
      paddingRight="pr-2"
      trailing={
        <SegmentedControl
          variant="segment"
          className="shrink-0"
          aria-label="양력 음력"
          options={CALENDAR_OPTIONS}
          value={calendarType}
          onChange={onCalendarTypeChange}
        />
      }
    />
  );
}
