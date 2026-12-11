import type { ReactNode } from 'react';

// 셸 좌우 여백(24px)에서 버튼을 4px 바깥으로 맞춘다.
export function ScreenHeader({
  left,
  right,
  children,
}: {
  left?: ReactNode;
  right?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="-mx-1 flex h-14 shrink-0 items-center justify-between">
      <div>{left}</div>
      {children && <div className="min-w-0 flex-1 px-2.5">{children}</div>}
      <div>{right}</div>
    </header>
  );
}
