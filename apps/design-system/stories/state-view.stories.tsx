import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { StateMessage, StateMessageButton } from '@/shared/components/state-message';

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
        <State
          title="인터넷 연결이 끊겼어요"
          description="연결 상태를 확인한 뒤 다시 시도해주세요."
        />
      </Example>
      <Example label="Server">
        <State title="잠시 문제가 생겼어요" description="돌을 읽는 중에 오류가 났어요." />
      </Example>
      <Example label="Empty">
        <State
          title="아직 쌓은 돌이 없어요"
          description="오늘의 개운법을 실천하면 첫 돌을 쌓을 수 있어요."
          label="개운법 보러가기"
        />
      </Example>
      <Example label="Timeout">
        <State
          title="생각보다 오래 걸리고 있어요"
          description="조금만 더 기다리거나 다시 시도해주세요."
        />
      </Example>
    </Examples>
  ),
};
