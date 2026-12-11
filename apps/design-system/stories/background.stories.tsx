import type { Meta, StoryObj } from '@storybook/react-vite';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';

import { Examples, Example } from './examples';

const meta = { title: 'Assets/Background' } satisfies Meta;
export default meta;

function Bloom({ variant }: { variant: 'cobalt' | 'peach' | 'calm' }) {
  return (
    <div className="rounded-12 bg-background-normal relative isolate aspect-[402/874] overflow-clip">
      <ShellBloom variant={variant} />
    </div>
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Background">
      <Example label="A · 코발트 블룸">
        <Bloom variant="cobalt" />
      </Example>
      <Example label="B · 피치 블룸">
        <Bloom variant="peach" />
      </Example>
      <Example label="C · 잔잔">
        <Bloom variant="calm" />
      </Example>
    </Examples>
  ),
};
