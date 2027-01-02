import { InlineField } from '@/features/onboarding/components/fields/inline-field';
import { FIELD_MESSAGES } from '@/features/onboarding/constants';
import { getBirthTimeStatus } from '@/features/onboarding/utils/birth-time';
import { formatDigits } from '@/features/onboarding/utils/digit-field';
import { formatTimeInput } from '@/shared/utils/digit-input';

type BirthTimeFieldProps = {
  /** 모르면 null */
  value: string | null;
  onChange: (value: string) => void;
  /** 모름을 켜거나 끈다 */
  onUnknownToggle: () => void;
};

export function BirthTimeField({ value, onChange, onUnknownToggle }: BirthTimeFieldProps) {
  const unknown = value === null;
  const outOfRange = !unknown && getBirthTimeStatus(value) === 'out-of-range';
  return (
    <InlineField
      label="태어난 시간"
      placeholder="00:00"
      value={value ?? ''}
      disabled={unknown}
      onChange={(event) => onChange(formatDigits(event, formatTimeInput))}
      inputMode="numeric"
      autoComplete="off"
      enterKeyHint="next"
      error={outOfRange ? FIELD_MESSAGES.birthTimeOutOfRange : undefined}
      trailing={
        <button
          type="button"
          aria-label="태어난 시간 모름"
          aria-pressed={unknown}
          onClick={onUnknownToggle}
          className="h-10 w-15 shrink-0 cursor-pointer rounded-full bg-background-card text-body-md-strong text-label-assistive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus aria-pressed:bg-surface-selected aria-pressed:text-label-inverse motion-safe:transition-colors"
        >
          모름
        </button>
      }
    />
  );
}
