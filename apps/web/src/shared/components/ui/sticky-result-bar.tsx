import type { ReactNode } from 'react';

import { Stone } from './stone';

export function StickyResultBar({ label, action }: { label: string; action: ReactNode }) {
  return (
    <div className="flex h-14 items-center justify-between gap-2 rounded-full border border-line-outline bg-background-bottom-bar pr-2 pl-5 backdrop-blur-glass">
      <div className="flex min-w-0 items-center gap-2.5 text-body-md-strong">
        {/* Figma 16px 슬롯의 원석(Size=S)만큼 보이도록 21px 로 그리고 넘치는 2.5px 는 음수 margin 으로 상쇄한다 */}
        <Stone type="gemLarge" className="-m-[2.5px] w-[21px]" />
        <span className="truncate">{label}</span>
      </div>
      {action}
    </div>
  );
}
