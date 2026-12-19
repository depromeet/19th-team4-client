import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type BottomActionsProps = {
  sticky?: boolean;
  children: ReactNode;
  overlay?: ReactNode;
};

/** 하단 버튼 영역에서 MobileShell의 하단 여백을 대신 처리한다. */
export function BottomActions({ children, overlay, sticky = true }: BottomActionsProps) {
  return (
    <div
      className={cn(
        sticky ? 'sticky bottom-0' : 'relative',
        'mt-auto -mb-[env(safe-area-inset-bottom)] flex shrink-0 flex-col items-stretch gap-2 pt-2 pb-[max(env(safe-area-inset-bottom),1rem)]',
      )}
    >
      {overlay && <div className="absolute inset-x-0 bottom-full mb-3">{overlay}</div>}
      {children}
    </div>
  );
}
