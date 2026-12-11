import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { LoadingStep, type LoadingStepState } from '@/shared/components/ui/loading-step';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Loading Step' } satisfies Meta;
export default meta;

const steps = [
  { state: 'done', title: 'Done', label: '타고난 기운 읽기' },
  { state: 'progress', title: 'Progress', label: '2027년 흐름 그리기' },
  { state: 'waiting', title: 'Waiting', label: '취업운 먼저 살펴보기' },
  { state: 'failed', title: 'Failed', label: '2027년 흐름 그리기' },
] satisfies { state: LoadingStepState; title: string; label: string }[];

export const States: StoryObj = {
  render: () => (
    <Examples title="Loading Step">
      {steps.map(({ state, title, label }) => (
        <Example key={state} label={title}>
          <ol>
            <LoadingStep state={state} label={label} />
          </ol>
        </Example>
      ))}
    </Examples>
  ),
};

function ProgressPreview() {
  const [completed, setCompleted] = useState(false);
  return (
    <Examples title="Loading Step">
      <Example label="Progress → Done">
        <ol>
          <LoadingStep label="2027년 흐름 그리기" state={completed ? 'done' : 'progress'} />
        </ol>
        <Button onClick={() => setCompleted(!completed)}>
          {completed ? '진행 상태로' : '단계 완료'}
        </Button>
      </Example>
    </Examples>
  );
}

export const Progress: StoryObj = { render: () => <ProgressPreview /> };
