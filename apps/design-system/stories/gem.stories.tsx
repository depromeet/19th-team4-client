import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Gem } from '@/shared/components/ui/gem';

import { Examples, Example } from './examples';

const meta = { title: 'Assets/Gem' } satisfies Meta;
export default meta;

export const States: StoryObj = {
  render: () => (
    <Examples title="Gem">
      {(
        [
          ['Small', 16],
          ['Medium', 162],
          ['Large', 228],
        ] as const
      ).flatMap(([label, width]) =>
        (['default', 'dim'] as const).map((tone) => (
          <Example key={label + tone} label={`${label} · ${width} / ${tone}`}>
            <div className="grid place-items-center py-6">
              <Gem width={width} tone={tone} />
            </div>
          </Example>
        )),
      )}
    </Examples>
  ),
};

function TonePreview() {
  const [dim, setDim] = useState(false);
  return (
    <Examples title="Gem">
      <Example label="Tone">
        <div className="grid justify-center py-6">
          <Gem width={162} tone={dim ? 'dim' : 'default'} />
        </div>
        <Button aria-pressed={dim} onClick={() => setDim(!dim)}>
          원석 톤 낮추기
        </Button>
      </Example>
    </Examples>
  );
}

export const Tone: StoryObj = { render: () => <TonePreview /> };
