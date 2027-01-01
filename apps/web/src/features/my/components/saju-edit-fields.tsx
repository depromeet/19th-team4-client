import { type ReactNode, useId, useState } from 'react';

import { Field, FieldHelper } from '@/shared/components/ui/field';
import { SegmentedControl } from '@/shared/components/ui/segmented-control';
import { TextField } from '@/shared/components/ui/text-field';
import { UnknownTimeButton } from '@/shared/components/ui/unknown-time-button';
import { birthDateError, getBirthDateStatus } from '@/shared/utils/birth-date';
import { getBirthTimeStatus } from '@/shared/utils/birth-time';
import { formatDateInput, formatTimeInput } from '@/shared/utils/digit-input';
import { isValidName } from '@/shared/utils/name';
import { CALENDAR_OPTIONS, FIELD_MESSAGES, GENDER_OPTIONS } from '@/shared/utils/profile-field';

import { NAME_MAX_LENGTH, type SajuEditForm } from '../utils/saju-edit';

type SajuEditFieldsProps = {
  form: SajuEditForm;
  onChange: (patch: Partial<SajuEditForm>) => void;
  /** 서버가 없는 날짜라고 거절했는지 (음력은 화면에서 다 확인할 수 없다) */
  dateRejected: boolean;
};

type TextFieldName = 'name' | 'birthDate' | 'birthTime';

/** 이름·성별·생년월일·태어난 시간 (Figma 22-1). 다 썼거나 칸에서 벗어나면 확인하고, 고치면 안내를 지운다. */
export function SajuEditFields({ form, onChange, dateRejected }: SajuEditFieldsProps) {
  const genderId = useId();
  const [left, setLeft] = useState<TextFieldName | null>(null);
  const change = (patch: Partial<SajuEditForm>) => {
    setLeft(null);
    onChange(patch);
  };
  const { name, gender, birthDate, calendarType, birthTime } = form;

  const nameError =
    left === 'name' && name.trim() && !isValidName(name) ? FIELD_MESSAGES.nameInvalid : undefined;
  const incompleteDate =
    left === 'birthDate' && getBirthDateStatus(birthDate, calendarType) === 'incomplete';
  const dateError =
    birthDateError(birthDate, calendarType) ??
    (incompleteDate || dateRejected ? FIELD_MESSAGES.birthDateNonexistent : undefined);
  const timeStatus = birthTime === null ? 'valid' : getBirthTimeStatus(birthTime);
  const timeError =
    timeStatus === 'out-of-range' || (timeStatus === 'incomplete' && left === 'birthTime')
      ? FIELD_MESSAGES.birthTimeOutOfRange
      : undefined;

  return (
    <div className="flex flex-col gap-10">
      <EditField
        label="이름"
        value={name}
        onChange={(value) => change({ name: value })}
        onLeave={() => setLeft('name')}
        error={nameError}
        maxLength={NAME_MAX_LENGTH}
        autoComplete="name"
      />
      <Field label="성별" labelId={genderId}>
        <SegmentedControl
          aria-labelledby={genderId}
          options={GENDER_OPTIONS}
          value={gender}
          onChange={(value) => change({ gender: value })}
        />
      </Field>
      <EditField
        label="생년월일"
        keypad="birthDate"
        placeholder="2000.01.01"
        value={birthDate}
        onChange={(value) => change({ birthDate: formatDateInput(value) })}
        onLeave={() => setLeft('birthDate')}
        error={dateError}
        trailing={
          <SegmentedControl
            aria-label="달력 종류"
            variant="pill"
            options={CALENDAR_OPTIONS}
            value={calendarType}
            onChange={(value) => change({ calendarType: value })}
          />
        }
      />
      <EditField
        label="태어난 시간"
        keypad="birthTime"
        placeholder="00:00"
        value={birthTime ?? ''}
        onChange={(value) => change({ birthTime: formatTimeInput(value) })}
        onLeave={() => setLeft('birthTime')}
        error={timeError}
        disabled={birthTime === null}
        trailing={
          <UnknownTimeButton
            unknown={birthTime === null}
            onClick={() => change({ birthTime: birthTime === null ? '' : null })}
          />
        }
      />
    </div>
  );
}

type EditFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onLeave: () => void;
  error?: string;
  /** 기기 키보드 대신 화면의 숫자 키패드로 쓰는 칸 */
  keypad?: 'birthDate' | 'birthTime';
  trailing?: ReactNode;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  autoComplete?: string;
};

function EditField({
  label,
  onChange,
  onLeave,
  error,
  keypad,
  trailing,
  autoComplete = 'off',
  ...props
}: EditFieldProps) {
  const id = useId();
  return (
    // 안내는 항목 사이 여백에 떠서 다른 칸을 밀지 않는다.
    <Field label={label} htmlFor={id} className="h-21 scroll-my-2">
      <TextField
        {...props}
        id={id}
        className="shrink-0 bg-background-card pr-2"
        onChange={(event) => onChange(event.target.value)}
        onBlur={onLeave}
        data-keypad-field={keypad}
        inputMode={keypad ? 'none' : undefined}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-help` : undefined}
        // 선택지를 눌러도 입력칸의 포커스(키패드)를 지킨다.
        trailing={trailing && <div onMouseDown={(event) => event.preventDefault()}>{trailing}</div>}
      />
      {error && <FieldHelper id={`${id}-help`} invalid helper={error} />}
    </Field>
  );
}
