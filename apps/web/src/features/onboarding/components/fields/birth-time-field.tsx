import { InlineField } from '@/features/onboarding/components/fields/inline-field';
import { FIELD_MESSAGES } from '@/features/onboarding/constants';
import { getBirthTimeStatus } from '@/features/onboarding/utils/birth-time';
import { formatTimeInput } from '@/shared/components/ui/time-field';

type BirthTimeFieldProps = {
  /** 모르면 null */
  value: string | null;
  onChange: (value: string) => void;
  onUnknownChange: (unknown: boolean) => void;
};

export function BirthTimeField({ value, onChange, onUnknownChange }: BirthTimeFieldProps) {
  const unknown = value === null;
  const invalid = !unknown && getBirthTimeStatus(value) === 'out-of-range';
  return (
    <InlineField
      label="태어난 시간"
      placeholder={unknown ? '--:--' : '00:00'}
      value={value ?? ''}
      onChange={(event) => onChange(formatTimeInput(event.target.value))}
      inputMode="numeric"
      enterKeyHint="done"
      autoFocus
      disabled={unknown}
      invalid={invalid}
      helper={
        unknown
          ? FIELD_MESSAGES.birthTimeUnknown
          : invalid
            ? FIELD_MESSAGES.birthTimeOutOfRange
            : undefined
      }
      trailing={
        <label className="relative flex h-10 w-15 shrink-0 items-center justify-center rounded-full bg-background-card text-body-md-strong text-label-assistive has-checked:bg-surface-selected has-checked:text-label-inverse has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-line-focus motion-safe:transition-colors">
          <input
            type="checkbox"
            aria-label="시간 모름"
            checked={unknown}
            onChange={(event) => onUnknownChange(event.target.checked)}
            className="absolute inset-0 m-0 size-full cursor-pointer opacity-0"
          />
          모름
        </label>
      }
    />
  );
}
