import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Bottom CTA' } satisfies Meta;
export default meta;

function LoadingButton() {
  const [loading, setLoading] = useState(false);
  return (
    <Button loading={loading} onClick={() => setLoading(true)}>
      다음
    </Button>
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Bottom CTA">
      <Example label="Enabled">
        <LoadingButton />
      </Example>
      <Example label="Pressed">
        <Button className="bg-primary-pressed">다음</Button>
      </Example>
      <Example label="Disabled">
        <Button disabled>다음</Button>
      </Example>
      <Example label="Loading">
        <Button loading>다음</Button>
      </Example>
      <Example label="With sub button">
        <div className="space-y-2">
          <Button>다음</Button>
          <Button variant="sub">나중에 하기</Button>
        </div>
      </Example>
    </Examples>
  ),
};
