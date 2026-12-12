import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stone } from '@/shared/components/ui/stone';

import { Examples, Example } from './examples';

const meta = { title: 'Assets/Stone' } satisfies Meta;
export default meta;

export const States: StoryObj = {
  render: () => (
    <Examples title="Stone">
      <Example label="Foundation · 주춧돌">
        <Stone variant="foundation" />
      </Example>
      <Example label="Mission · 미션돌">
        <Stone variant="mission" />
      </Example>
      <Example label="Empty · 빈 자리">
        <Stone variant="empty" />
      </Example>
    </Examples>
  ),
};
