import { InlineField } from '@/features/onboarding/components/fields/inline-field';
import { FIELD_MESSAGES } from '@/features/onboarding/constants';
import { getBirthTimeStatus } from '@/features/onboarding/utils/birth-time';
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
      trailing={
        <button
          type="button"
          aria-label="태어난 시간 모름"
          aria-pressed={unknown}
          onClick={onUnknown}
          className="h-10 w-15 shrink-0 cursor-pointer rounded-full bg-background-card text-body-md-strong text-label-assistive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus aria-pressed:bg-surface-selected aria-pressed:text-label-inverse motion-safe:transition-colors"
        >
          모름
        </button>
      }
    />
  );
}
