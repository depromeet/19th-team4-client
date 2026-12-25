import { InlineField } from '@/features/onboarding/components/fields/inline-field';
import { FIELD_MESSAGES, GENDER_OPTIONS, NAME_MAX_LENGTH } from '@/features/onboarding/constants';
import type { Gender } from '@/features/onboarding/types';
import { hasInvalidNameCharacter } from '@/features/onboarding/utils/name';
import { SegmentedControl } from '@/shared/components/ui/segmented-control';

type NameFieldProps = {
  value: string;
  onChange: (value: string) => void;
  gender: Gender | null;
  onGenderChange: (gender: Gender) => void;
};

export function NameField({ value, onChange, gender, onGenderChange }: NameFieldProps) {
  const invalid = hasInvalidNameCharacter(value);
  return (
    <InlineField
      label="이름"
      placeholder="이름을 알려주세요"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      maxLength={NAME_MAX_LENGTH}
      autoComplete="name"
      enterKeyHint="next"
      autoFocus
      invalid={invalid}
      // Figma 02~04: 안내 문구와 글자 수는 입력 중이 아니어도 늘 보인다.
      helper={invalid ? FIELD_MESSAGES.nameInvalid : FIELD_MESSAGES.nameHelper}
      counter={`${value.length}/${NAME_MAX_LENGTH}`}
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
