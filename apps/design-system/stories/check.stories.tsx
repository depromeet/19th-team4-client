import type { Meta, StoryObj } from '@storybook/react-vite';
import { Check } from '@/shared/components/ui/check';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Check' } satisfies Meta;
export default meta;

export const States: StoryObj = {
  render: () => (
    <Examples title="Check">
      <Example label="Unchecked">
        <Check aria-label="이용약관 동의" />
      </Example>
      <Example label="Checked">
        <Check aria-label="개인정보 처리방침 동의" defaultChecked />
      </Example>
    </Examples>
  ),
};
