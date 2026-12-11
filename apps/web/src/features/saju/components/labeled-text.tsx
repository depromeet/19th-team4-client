import type { ReactNode } from 'react';

import { ChapterLabel } from './chapter';

/** 작은 소제목과 한 문단. 카드 안에서 여러 개를 이어 붙여 쓴다. */
export function LabeledText({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <ChapterLabel as="h4">{label}</ChapterLabel>
      <p className="text-body-lg text-label-normal">{children}</p>
    </div>
  );
}
