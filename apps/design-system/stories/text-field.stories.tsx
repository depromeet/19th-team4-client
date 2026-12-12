import type { Meta, StoryObj } from '@storybook/react-vite';

import { useId, useState } from 'react';
import { TextField } from '@/shared/components/ui/text-field';
import { Field, FieldHelper } from '@/shared/components/ui/field';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Text Field' } satisfies Meta;
export default meta;

function NameField({
  initial = '',
  focused,
  disabled,
}: {
  initial?: string;
  focused?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  const [value, setValue] = useState(initial);
  const error = /[^가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z ]/.test(value)
    ? '한글 또는 영문만 입력해주세요'
    : value.length > 10
      ? '이름은 최대 10자까지 입력할 수 있어요'
      : undefined;
  return (
    <Field label="이름" htmlFor={id}>
      <TextField
        id={id}
        ref={focused ? (input) => input?.focus({ preventScroll: true }) : undefined}
        aria-describedby={id + '-help'}
        aria-invalid={!!error}
        placeholder="이름을 입력해주세요"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onClear={() => setValue('')}
        disabled={disabled}
      />
      <FieldHelper
        id={id + '-help'}
        invalid={!!error}
        helper={error ?? '한글·영문 최대 10자'}
        counter={`${value.length}/10`}
      />
    </Field>
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Text Field">
      <Example label="Default">
        <NameField />
      </Example>
      <Example label="Focused">
        <NameField focused initial="김하늘" />
      </Example>
      <Example label="Filled">
        <NameField initial="김돌탑" />
      </Example>
      <Example label="Error">
        <NameField initial="돌탑123" />
      </Example>
      <Example label="Disabled">
        <NameField initial="김돌탑" disabled />
      </Example>
    </Examples>
  ),
};
