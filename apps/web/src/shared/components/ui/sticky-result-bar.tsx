import type { ReactNode } from 'react';

import { Gem } from './gem';

export function StickyResultBar({ label, action }: { label: string; action: ReactNode }) {
  return (
    <div className="flex h-14 items-center justify-between gap-2 rounded-full border border-line-outline bg-background-bottom-bar pr-2 pl-5 backdrop-blur-[8.6px]">
      <div className="flex min-w-0 items-center gap-2.5 text-body-md-strong">
        <Gem width={16} className="drop-shadow-[0_0_4.6px_rgba(128,204,242,0.45)]" />
        <span className="truncate">{label}</span>
      </div>
      {action}
    </div>
  );
}
