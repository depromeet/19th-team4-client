import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { TimeField } from '@/shared/components/ui/time-field';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Time Field' } satisfies Meta;
export default meta;

function TimeExample({
  initial = '',
  focused,
  error,
  initiallyUnknown = false,
}: {
  initial?: string;
  focused?: boolean;
  error?: string;
  initiallyUnknown?: boolean;
}) {
  const [value, setValue] = useState(initial);
  const [unknown, setUnknown] = useState(initiallyUnknown);
  return (
    <TimeField
      value={value}
      onChange={setValue}
      unknown={unknown}
      onUnknownChange={setUnknown}
      error={error}
      inputRef={focused ? (input) => input?.focus({ preventScroll: true }) : undefined}
    />
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Time Field">
      <Example label="Default">
        <TimeExample />
      </Example>
      <Example label="Focused">
        <TimeExample focused />
      </Example>
      <Example label="Filled">
        <TimeExample initial="13:30" />
      </Example>
      <Example label="Error">
        <TimeExample initial="28:00" error="00:00부터 23:59 사이로 입력해주세요" />
      </Example>
      <Example label="Unknown">
        <TimeExample initiallyUnknown />
      </Example>
    </Examples>
  ),
};
