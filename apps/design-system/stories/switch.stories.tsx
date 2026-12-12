import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Switch } from '@/shared/components/ui/switch';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Switch' } satisfies Meta;
export default meta;

function SwitchExample({ initial }: { initial: boolean }) {
  const [checked, setChecked] = useState(initial);
  return <Switch aria-label="알림" checked={checked} onCheckedChange={setChecked} />;
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Switch">
      <Example label="On">
        <SwitchExample initial />
      </Example>
      <Example label="Off">
        <SwitchExample initial={false} />
      </Example>
    </Examples>
  ),
};
