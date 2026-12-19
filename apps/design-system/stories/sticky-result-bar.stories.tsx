import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';

import { StickyResultBar } from '@/shared/components/ui/sticky-result-bar';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Sticky Result Bar' } satisfies Meta;
export default meta;

function ResultPreview() {
  const [invited, setInvited] = useState(false);
  return (
    <StickyResultBar
      label="하늘님의 돌탑 · 0층"
      action={
        <button
          type="button"
          className="bg-button-normal text-body-md-strong text-label-inverse active:bg-button-pressed focus-visible:outline-line-focus h-10 shrink-0 cursor-pointer rounded-full px-4 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed aria-disabled:cursor-not-allowed motion-safe:transition-colors"
          onClick={() => setInvited(!invited)}
          aria-pressed={invited}
        >
          {invited ? '소원 선택됨' : '소원 빌러 가기'}
        </button>
      }
    />
  );
}

function CountdownPreview() {
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    if (remaining === null || remaining === 0) return;
    const timer = window.setTimeout(() => setRemaining(remaining - 1), 1_000);
    return () => window.clearTimeout(timer);
  }, [remaining]);
  const progress = remaining === null ? 67 : Math.round((remaining / 3) * 100);
  return (
    <div className="text-body-md-strong space-y-4 text-center">
      <div
        role="progressbar"
        aria-label="카운트다운 남은 시간"
        aria-valuenow={progress}
        className="bg-static-white/10 h-1"
      >
        <div
          className="via-accent-normal h-full bg-linear-to-r from-[#9fdcff] to-[#ffa89f] motion-safe:transition-[width] motion-safe:duration-1000 motion-safe:ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p role="status">
        {remaining === 0 ? '카운트다운 완료' : `${remaining ?? 3}초 뒤에 소원을 빌러가요`}
      </p>
      <button
        type="button"
        onClick={() => setRemaining(3)}
        disabled={remaining !== null && remaining > 0}
        className="bg-background-card-strong focus-visible:outline-line-focus cursor-pointer rounded-full px-4 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-not-allowed"
      >
        카운트다운 미리보기
      </button>
    </div>
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Sticky Result Bar">
      <Example label="Default">
        <ResultPreview />
      </Example>
      <Example label="Countdown">
        <CountdownPreview />
      </Example>
    </Examples>
  ),
};
