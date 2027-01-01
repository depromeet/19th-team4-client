import { InlineField } from '@/features/onboarding/components/fields/inline-field';
import type { CalendarType } from '@/features/onboarding/types';
import { birthDateError } from '@/shared/utils/birth-date';
import { CALENDAR_OPTIONS } from '@/shared/utils/profile-field';
import { formatDateInput } from '@/shared/utils/digit-input';
import { SegmentedControl } from '@/shared/components/ui/segmented-control';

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
      onChange={(event) => onChange(formatDateInput(event.target.value))}
      // 기기 키보드 대신 화면 아래의 숫자 키패드(NumberKeypad)로 쓴다
      inputMode="none"
      autoComplete="off"
      enterKeyHint="next"
      error={birthDateError(value, calendarType)}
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
