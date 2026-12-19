import { useId } from 'react';

import { FIELD_MESSAGES, NAME_MAX_LENGTH } from '@/features/onboarding/constants';
import { hasInvalidNameCharacter } from '@/features/onboarding/utils/name';
import { Field, FieldHelper } from '@/shared/components/ui/field';
import { TextField } from '@/shared/components/ui/text-field';

type NameFieldProps = {
  value: string;
  onChange: (value: string) => void;
};

export function NameField({ value, onChange }: NameFieldProps) {
  const id = useId();
  const invalid = hasInvalidNameCharacter(value);

  return (
    <Field label="이름" htmlFor={id}>
      <TextField
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onClear={() => onChange('')}
        clearLabel="이름 지우기"
        maxLength={NAME_MAX_LENGTH}
        placeholder="김모운"
        autoComplete="name"
        enterKeyHint="next"
        aria-invalid={invalid}
        aria-describedby={id + '-help'}
      />
      {/* Figma 02~04: 안내 문구와 글자 수는 입력 중이 아니어도 늘 보인다. */}
      <FieldHelper
        id={id + '-help'}
        invalid={invalid}
        helper={invalid ? FIELD_MESSAGES.nameInvalid : FIELD_MESSAGES.nameHelper}
        counter={`${value.length}/${NAME_MAX_LENGTH}`}
      />
    </Field>
  );
}
