import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { STATE_PRESETS, StateMessage, StateMessageButton } from '@/shared/components/state-message';

import { Examples, Example } from './examples';

const meta = { title: 'Components/State View' } satisfies Meta;
export default meta;

function State({
  title,
  description,
  label = '다시 시도',
}: {
  title: string;
  description: string;
  label?: string;
}) {
  const [activated, setActivated] = useState(false);
  return (
    <StateMessage
      className="py-1"
      title={activated ? '작업을 선택했어요' : title}
      description={activated ? label : description}
      action={
        <StateMessageButton onClick={() => setActivated(!activated)}>
          {activated ? '상태로 돌아가기' : label}
        </StateMessageButton>
      }
    />
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="State View">
      <Example label="Network">
        <State {...STATE_PRESETS.network} />
      </Example>
      <Example label="Server">
        <State {...STATE_PRESETS.server} />
      </Example>
      <Example label="Empty">
        <State
          title="아직 쌓은 돌이 없어요"
          description="오늘의 개운법을 실천하면 첫 돌을 쌓을 수 있어요."
          label="개운법 보러가기"
        />
      </Example>
      <Example label="Timeout">
        <State {...STATE_PRESETS.timeout} />
      </Example>
    </Examples>
  ),
};
