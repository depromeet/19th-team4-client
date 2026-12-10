import { InputField } from '@/features/onboarding/components/ui/input-field';
import { FIELD_MESSAGES, NAME_MAX_LENGTH } from '@/features/onboarding/constants';
import { hasInvalidNameCharacter } from '@/features/onboarding/utils/name';

type NameFieldProps = {
  value: string;
  onChange: (value: string) => void;
};

/** 이름 입력 (한글·영문 최대 10자). 포커스 중에는 안내 문구와 글자 수를 보여준다 */
export function NameField({ value, onChange }: NameFieldProps) {
  const error = hasInvalidNameCharacter(value) ? FIELD_MESSAGES.nameInvalid : null;

  return (
    <InputField
      id="onboarding-name"
      label="이름"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onClear={() => onChange('')}
      maxLength={NAME_MAX_LENGTH}
      placeholder="김돌탑"
      autoComplete="name"
      enterKeyHint="next"
      helper={FIELD_MESSAGES.nameHelper}
      helperOnFocus
      error={error}
      counter={`${value.length}/${NAME_MAX_LENGTH}`}
    />
  );
}
