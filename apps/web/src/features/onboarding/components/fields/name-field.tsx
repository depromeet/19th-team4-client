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
    <Field label="이름" htmlFor={id} className="group">
      <TextField
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onClear={() => onChange('')}
        clearLabel="이름 지우기"
        maxLength={NAME_MAX_LENGTH}
        placeholder="김돌탑"
        autoComplete="name"
        enterKeyHint="next"
        aria-invalid={invalid}
        aria-describedby={id + '-help'}
      />
      <div className={invalid ? undefined : 'hidden group-focus-within:block'}>
        <FieldHelper
          id={id + '-help'}
          invalid={invalid}
          helper={invalid ? FIELD_MESSAGES.nameInvalid : FIELD_MESSAGES.nameHelper}
          counter={`${value.length}/${NAME_MAX_LENGTH}`}
        />
      </div>
    </Field>
  );
}
