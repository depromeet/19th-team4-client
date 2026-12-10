import { CheckIcon } from '@/features/onboarding/components/ui/check-icon';
import { InputField } from '@/features/onboarding/components/ui/input-field';
import { FIELD_MESSAGES } from '@/features/onboarding/constants';
import { formatBirthTimeInput, getBirthTimeStatus } from '@/features/onboarding/utils/birth-time';
import { cn } from '@/shared/utils/cn';

type BirthTimeFieldProps = {
  value: string;
  isUnknown: boolean;
  onChange: (value: string) => void;
  onUnknownChange: (isUnknown: boolean) => void;
};

/**
 * 태어난 시간 입력 (숫자 4자리 → HH:MM 자동 포맷) + '시간 모름' 체크.
 * 시간 모름을 고르면 입력칸을 비활성화하고 안내 문구를 보여준다.
 */
export function BirthTimeField({
  value,
  isUnknown,
  onChange,
  onUnknownChange,
}: BirthTimeFieldProps) {
  const error =
    !isUnknown && getBirthTimeStatus(value) === 'out-of-range'
      ? FIELD_MESSAGES.birthTimeOutOfRange
      : null;

  return (
    <InputField
      id="onboarding-birth-time"
      label="태어난 시간"
      value={value}
      onChange={(e) => onChange(formatBirthTimeInput(e.target.value))}
      inputMode="numeric"
      placeholder={isUnknown ? '--:--' : 'HH:MM'}
      maxLength={5}
      disabled={isUnknown}
      enterKeyHint="next"
      error={error}
      helper={isUnknown ? FIELD_MESSAGES.birthTimeUnknown : undefined}
      paddingRight="pr-4"
      trailing={
        <button
          type="button"
          role="checkbox"
          aria-checked={isUnknown}
          onClick={() => onUnknownChange(!isUnknown)}
          className="flex shrink-0 items-center gap-0.5"
        >
          <CheckIcon checked={isUnknown} />
          <span
            className={cn(
              'text-body-md font-semibold transition-colors',
              isUnknown ? 'text-label-strong' : 'text-label-alternative',
            )}
          >
            시간 모름
          </span>
        </button>
      }
    />
  );
}
