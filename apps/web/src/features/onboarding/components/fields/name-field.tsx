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
  /** 성별을 고르지 않고 넘어가려 했는지 */
  genderMissing: boolean;
};

/**
 * 이름과 성별.
 * 리뉴얼 시안(05)에는 성별이 없지만, 사주 분석 API 가 성별을 꼭 받아야 해서 생년월일의 알약 자리와 같은 모양으로 둔다.
 */
export function NameField({
  value,
  onChange,
  gender,
  onGenderChange,
  genderMissing,
}: NameFieldProps) {
  return (
    <InlineField
      label="이름"
      placeholder="홍길동"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      maxLength={NAME_MAX_LENGTH}
      autoComplete="name"
      enterKeyHint="done"
      autoFocus
      error={
        hasInvalidNameCharacter(value)
          ? FIELD_MESSAGES.nameInvalid
          : genderMissing
            ? FIELD_MESSAGES.genderRequired
            : undefined
      }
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
