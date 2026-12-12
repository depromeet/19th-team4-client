import type { Meta, StoryObj } from '@storybook/react-vite';
import { useId, useState } from 'react';
import { TextArea } from '@/shared/components/ui/text-area';
import { FieldHelper } from '@/shared/components/ui/field';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Text Area' } satisfies Meta;
export default meta;

function Record({ initial = '', focused }: { initial?: string; focused?: boolean }) {
  const id = useId();
  const [value, setValue] = useState(initial);
  const length = Array.from(value).length;
  const invalid = length > 50;
  return (
    <div className="space-y-2">
      <TextArea
        aria-label="실천 기록"
        aria-describedby={id}
        aria-invalid={invalid}
        ref={focused ? (input) => input?.focus({ preventScroll: true }) : undefined}
        placeholder="오늘의 실천을 남겨볼까요?"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <FieldHelper
        id={id}
        invalid={invalid}
        helper={invalid ? '기록은 최대 50자까지 쓸 수 있어요' : undefined}
        counter={`${length}/50`}
      />
    </div>
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Text Area">
      <Example label="Default">
        <Record />
      </Example>
      <Example label="Focused">
        <Record focused initial="초록 펜 올려두고 미뤄둔 지원서 하나 냄" />
      </Example>
      <Example label="Filled">
        <Record initial="초록 펜을 책상에 올려두었어요." />
      </Example>
      <Example label="Error">
        <Record initial="오늘은 미뤄두었던 지원서를 마무리하고, 저녁에는 책상을 정리한 뒤 내일 해야 할 일을 공책에 적어두었어요." />
      </Example>
    </Examples>
  ),
};
