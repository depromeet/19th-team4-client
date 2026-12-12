import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { InlineBanner } from '@/shared/components/ui/inline-banner';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Inline Banner' } satisfies Meta;
export default meta;

function RetryBanner() {
  const [retried, setRetried] = useState(false);
  return retried ? (
    <InlineBanner>오늘의 운세를 불러왔어요</InlineBanner>
  ) : (
    <InlineBanner variant="error" onClick={() => setRetried(true)}>
      운세를 불러오지 못했어요. 탭해서 다시 시도
    </InlineBanner>
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Inline Banner">
      <Example label="Error">
        <RetryBanner />
      </Example>
      <Example label="Info">
        <InlineBanner>오늘의 운세는 매일 오전 9시에 바뀌어요</InlineBanner>
      </Example>
      <Example label="Offline">
        <InlineBanner variant="offline">
          오프라인 상태예요. 마지막으로 받은 운세를 보여드려요
        </InlineBanner>
      </Example>
    </Examples>
  ),
};
