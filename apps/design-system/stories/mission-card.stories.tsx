import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { MissionCard } from '@/shared/components/ui/mission-card';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Mission Card' } satisfies Meta;
export default meta;

function Mission({
  initial = 'default',
}: {
  initial?: 'default' | 'completed' | 'locked' | 'error';
}) {
  const [state, setState] = useState(initial);
  const [subscribed, setSubscribed] = useState(false);
  const title =
    state === 'locked'
      ? subscribed
        ? '알림을 신청했어요'
        : '내일 오전 9시에 열려요'
      : state === 'error'
        ? '개운법을 불러오지 못했어요'
        : '책상에 초록 물건 하나 두기';
  return (
    <MissionCard
      state={state}
      title={title}
      badge="木"
      onAction={
        subscribed
          ? undefined
          : () => {
              if (state === 'locked') setSubscribed(true);
              else setState(state === 'error' ? 'default' : 'completed');
            }
      }
    />
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Mission Card">
      <Example label="Default">
        <Mission />
      </Example>
      <Example label="Completed">
        <Mission initial="completed" />
      </Example>
      <Example label="Locked">
        <Mission initial="locked" />
      </Example>
      <Example label="Error">
        <Mission initial="error" />
      </Example>
    </Examples>
  ),
};
