import type { Meta, StoryObj } from '@storybook/react-vite';
import { Skeleton } from '@/shared/components/ui/skeleton';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Skeleton' } satisfies Meta;
export default meta;

export const States: StoryObj = {
  render: () => (
    <Examples title="Skeleton">
      <Example label="Line">
        <Skeleton />
      </Example>
      <Example label="Card">
        <Skeleton variant="card" />
      </Example>
      <Example label="Mission">
        <Skeleton variant="mission" />
      </Example>
    </Examples>
  ),
};
