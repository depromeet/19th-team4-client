import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { OptionCard } from '@/shared/components/ui/option-card';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Option Card' } satisfies Meta;
export default meta;

function Option({ initial = false, className }: { initial?: boolean; className?: string }) {
  const [selected, setSelected] = useState(initial);
  return (
    <OptionCard
      title="직장·취업"
      description="지금 이 일이 맞을까"
      selected={selected}
      onClick={() => setSelected(!selected)}
      className={className}
    />
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Option Card">
      <Example label="Default">
        <Option />
      </Example>
      <Example label="Selected">
        <Option initial />
      </Example>
      <Example label="Pressed">
        <Option className="bg-background-card-strong" />
      </Example>
    </Examples>
  ),
};
