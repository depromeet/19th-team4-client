import { InlineField } from '@/features/onboarding/components/fields/inline-field';
import { UnknownTimeButton } from '@/shared/components/ui/unknown-time-button';
import { FIELD_MESSAGES } from '@/shared/utils/profile-field';
import { getBirthTimeStatus } from '@/shared/utils/birth-time';
import { formatTimeInput } from '@/shared/utils/digit-input';

type BirthTimeFieldProps = {
  /** 모르면 null */
  value: string | null;
  onChange: (value: string) => void;
  onUnknown: () => void;
};

export function BirthTimeField({ value, onChange, onUnknown }: BirthTimeFieldProps) {
  const unknown = value === null;
  const outOfRange = !unknown && getBirthTimeStatus(value) === 'out-of-range';
  return (
    <InlineField
      label="태어난 시간"
      placeholder="00:00"
      value={value ?? ''}
      onChange={(event) => onChange(formatTimeInput(event.target.value))}
      // 기기 키보드 대신 화면 아래의 숫자 키패드(NumberKeypad)로 쓴다
      inputMode="none"
      autoComplete="off"
      enterKeyHint="next"
      error={outOfRange ? FIELD_MESSAGES.birthTimeOutOfRange : undefined}
      trailing={<UnknownTimeButton unknown={unknown} onClick={onUnknown} />}
    />
  );
}
