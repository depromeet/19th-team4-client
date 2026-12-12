import type { Meta, StoryObj } from '@storybook/react-vite';
import { GemIllustration } from '@/shared/components/ui/gem-illustration';

import { Examples, Example } from './examples';

const meta = { title: 'Assets/Gem Illustration' } satisfies Meta;
export default meta;

export const States: StoryObj = {
  render: () => (
    <Examples title="Gem Illustration">
      <Example label="Entry · 사주 입력">
        <GemIllustration variant="entry" />
      </Example>
      <Example label="Analysis · 사주 분석 중">
        <GemIllustration variant="analysis" />
      </Example>
    </Examples>
  ),
};
