import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

// 셸 좌우 여백(24px)에서 버튼을 4px 바깥으로 맞춘다. 온보딩 리뉴얼 화면은 className 으로 8px 바깥에 둔다.
export function ScreenHeader({
  left,
  right,
  children,
  className,
}: {
  left?: ReactNode;
  right?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn('-mx-1 flex h-14 shrink-0 items-center justify-between', className)}>
      <div>{left}</div>
      {children && <div className="min-w-0 flex-1 px-2.5">{children}</div>}
      <div>{right}</div>
    </header>
  );
}
