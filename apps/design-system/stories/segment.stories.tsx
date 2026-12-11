import type { Meta, StoryObj } from '@storybook/react-vite';

import { useState } from 'react';
import { SegmentedControl } from '@/shared/components/ui/segmented-control';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Segment' } satisfies Meta;
export default meta;

function CalendarSegment({ initial }: { initial: 'solar' | 'lunar' }) {
  const [value, setValue] = useState(initial);
  return (
    <SegmentedControl
      variant="segment"
      aria-label="달력 종류"
      options={[
        { value: 'solar', label: '양력' },
        { value: 'lunar', label: '음력' },
      ]}
      value={value}
      onChange={setValue}
    />
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Segment">
      <Example label="양력">
        <CalendarSegment initial="solar" />
      </Example>
      <Example label="음력">
        <CalendarSegment initial="lunar" />
      </Example>
    </Examples>
  ),
};
