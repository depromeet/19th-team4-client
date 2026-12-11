import type { ReactNode } from 'react';

/**
 * 화면 맨 위 줄 (Figma `Top Bar`: 높이 56, 좌우 패딩 20, 44px 아이콘 버튼).
 * 셸 좌우 여백(24px)보다 버튼이 4px 바깥에 놓이도록 음수 여백을 준다.
 */
export function ScreenHeader({ left, right }: { left?: ReactNode; right?: ReactNode }) {
  return (
    <header className="-mx-1 flex h-14 shrink-0 items-center justify-between">
      <div>{left}</div>
      <div>{right}</div>
    </header>
  );
}
