import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentProps } from 'react';
import { DateField } from '@/shared/components/ui/date-field';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Date Field' } satisfies Meta;
export default meta;

function DateExample({
  initial = '',
  focused,
  error,
  disabled,
}: {
  initial?: string;
  focused?: boolean;
  error?: string;
  disabled?: boolean;
}) {
  const [value, setValue] = useState(initial);
  const [calendarType, setCalendarType] =
    useState<ComponentProps<typeof DateField>['calendarType']>('SOLAR');
  return (
    <DateField
      value={value}
      onChange={setValue}
      calendarType={calendarType}
      onCalendarTypeChange={setCalendarType}
      error={error}
      disabled={disabled}
      inputRef={focused ? (input) => input?.focus({ preventScroll: true }) : undefined}
    />
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Date Field">
      <Example label="Default">
        <DateExample />
      </Example>
      <Example label="Focused">
        <DateExample focused initial="2001.01.18" />
      </Example>
      <Example label="Filled">
        <DateExample initial="2001.01.18" />
      </Example>
      <Example label="Error">
        <DateExample initial="2001.02.31" error="존재하지 않는 날짜예요" />
      </Example>
      <Example label="Disabled">
        <DateExample initial="2001.01.18" disabled />
      </Example>
    </Examples>
  ),
};
