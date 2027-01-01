import { InlineField } from '@/features/onboarding/components/fields/inline-field';
import { NAME_MAX_LENGTH } from '@/features/onboarding/constants';
import { FIELD_MESSAGES, GENDER_OPTIONS } from '@/shared/utils/profile-field';
import type { Gender } from '@/features/onboarding/types';
import { hasInvalidNameCharacter } from '@/shared/utils/name';
import { SegmentedControl } from '@/shared/components/ui/segmented-control';

type NameFieldProps = {
  value: string;
  onChange: (value: string) => void;
  gender: Gender | null;
  onGenderChange: (gender: Gender) => void;
};

export function NameField({ value, onChange, gender, onGenderChange }: NameFieldProps) {
  return (
    <InlineField
      label="이름"
      placeholder="홍길동"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      maxLength={NAME_MAX_LENGTH}
      autoComplete="name"
      enterKeyHint="next"
      error={hasInvalidNameCharacter(value) ? FIELD_MESSAGES.nameInvalid : undefined}
      trailing={
        <SegmentedControl
          aria-label="성별"
          variant="pill"
          options={GENDER_OPTIONS}
          value={gender}
          onChange={onGenderChange}
        />
      }
    />
  );
}
