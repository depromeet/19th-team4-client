import type { Meta, StoryObj } from '@storybook/react-vite';
import { InlineBanner } from '@/shared/components/ui/inline-banner';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Inline Banner' } satisfies Meta;
export default meta;

export const States: StoryObj = {
  render: () => (
    <Examples title="Inline Banner">
      <Example label="Error">
        <InlineBanner onClick={() => {}}>운세를 불러오지 못했어요. 탭해서 다시 시도</InlineBanner>
      </Example>
      <Example label="Offline">
        <InlineBanner variant="offline">
          오프라인 상태예요. 마지막으로 받은 운세를 보여드려요
        </InlineBanner>
      </Example>
    </Examples>
  ),
};
