import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconButton } from '@/shared/components/ui/icon-button';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Icon Button' } satisfies Meta;
export default meta;

export const States: StoryObj = {
  render: () => (
    <Examples title="Icon Button">
      <Example label="Default">
        <IconButton icon="back" aria-label="뒤로" />
      </Example>
      <Example label="Pressed">
        <IconButton icon="back" aria-label="뒤로" className="bg-surface-selected *:brightness-0" />
      </Example>
      <Example label="Disabled">
        <IconButton disabled icon="back" aria-label="뒤로" />
      </Example>
      <Example label="Icons">
        <div className="flex flex-wrap gap-2">
          <IconButton icon="close" aria-label="닫기" />
          <IconButton icon="share" aria-label="공유" />
          <IconButton icon="reroll" aria-label="다시 뽑기" />
          <IconButton icon="mypage" aria-label="마이페이지" />
        </div>
      </Example>
    </Examples>
  ),
};
