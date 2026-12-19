import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { FloatingButton } from '@/shared/components/ui/floating-button';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Floating Button' } satisfies Meta;
export default meta;

function StackDemo() {
  const [count, setCount] = useState(0);
  return (
    <div className="flex items-center gap-2">
      <FloatingButton icon="stack" aria-label="돌 쌓기" onClick={() => setCount(count + 1)} />
      <span aria-live="polite" className="text-body-md">
        {count}개
      </span>
    </div>
  );
}

function ScrollToTopPreview() {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = container.current;
    element?.scrollTo({ top: element.scrollHeight, behavior: 'instant' });
  }, []);
  return (
    <div className="relative">
      <div
        ref={container}
        aria-label="돌탑 미리보기"
        tabIndex={0}
        className="rounded-12 bg-background-card h-36 overflow-auto motion-safe:scroll-smooth"
      >
        <p className="text-body-md-strong h-36 px-4 py-4">오늘의 돌탑</p>
        <p className="text-body-md text-label-alternative h-36 px-4 py-4">최근 쌓은 돌</p>
      </div>
      <FloatingButton
        icon="arrow-up"
        aria-label="위로"
        className="absolute right-3 bottom-3"
        onClick={() => container.current?.scrollTo({ top: 0 })}
      />
    </div>
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Floating Button">
      <Example label="Stack">
        <StackDemo />
      </Example>
      <Example label="Arrow up">
        <ScrollToTopPreview />
      </Example>
      <Example label="Disabled">
        <FloatingButton icon="arrow-up" aria-label="위로" disabled />
      </Example>
    </Examples>
  ),
};
