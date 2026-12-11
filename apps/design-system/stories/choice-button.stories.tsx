import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { SegmentedControl } from '@/shared/components/ui/segmented-control';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Choice Button' } satisfies Meta;
export default meta;

function Choices({
  selected,
  disabled,
  invalid,
}: {
  selected?: boolean;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const [value, setValue] = useState<'male' | 'female' | null>(selected ? 'female' : null);
  return (
    <SegmentedControl
      aria-label="성별"
      aria-invalid={invalid}
      disabled={disabled}
      options={[
        { value: 'female', label: '여자' },
        { value: 'male', label: '남자' },
      ]}
      value={value}
      onChange={setValue}
    />
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Choice Button">
      <Example label="Default">
        <Choices />
      </Example>
      <Example label="Selected">
        <Choices selected />
      </Example>
      <Example label="Disabled">
        <Choices disabled />
      </Example>
      <Example label="Error">
        <Choices invalid />
      </Example>
    </Examples>
  ),
};
