import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stone } from '@/shared/components/ui/stone';

import { Examples, Example } from './examples';

const meta = { title: 'Assets/Stone' } satisfies Meta;
export default meta;

export const States: StoryObj = {
  render: () => (
    <Examples title="Stone">
      <Example label="Gem 원석 (227.7)">
        <Stone type="gem" className="mx-auto w-57" />
      </Example>
      <Example label="Gem Large 사주 결과 원석 (171)">
        <Stone type="gemLarge" className="mx-auto w-[171px]" />
      </Example>
      <Example label="Foundation 주춧돌 (220)">
        <Stone type="foundation" className="mx-auto w-55" />
      </Example>
      <Example label="Mission 미션돌 (110)">
        <Stone type="mission" className="mx-auto w-[110px]" />
      </Example>
    </Examples>
  ),
};
