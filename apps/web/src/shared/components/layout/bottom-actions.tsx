import type { ReactNode } from 'react';

type BottomActionsProps = {
  children: ReactNode;
  /** 버튼 영역 바로 위에 띄울 요소 (예: Toast). 레이아웃 흐름에서 빠져 본문을 밀지 않는다 */
  overlay?: ReactNode;
};

/**
 * 화면 하단 CTA 영역 (Figma `Bottom CTA`: 위 8px · 버튼 사이 8px · 아래는 홈 인디케이터 영역).
 * - 본문이 길어도 화면 아래에 붙어 있도록 sticky 로 고정하고, 뒤로 지나가는 본문은 바탕색으로 덮는다.
 *   버튼 영역까지는 완전히 불투명하게 칠하고 위쪽 여백(8px)만 흐리게 넘긴다.
 * - MobileShell 의 하단 safe-area 여백을 음수 margin 으로 상쇄하고 이 영역이 직접 safe-area 를 채운다.
 *   (sticky 로 붙었을 때 홈 인디케이터 영역으로 본문이 비치지 않게 하기 위함)
 * - safe-area 가 없는 기기(Android·데스크톱)에서는 화면 끝에 붙지 않도록 최소 16px 을 띄운다.
 */
export function BottomActions({ children, overlay }: BottomActionsProps) {
  return (
    <div className="sticky bottom-0 mt-auto -mb-[env(safe-area-inset-bottom)] flex shrink-0 flex-col items-stretch gap-2 bg-[linear-gradient(to_top,var(--color-background-normal)_calc(100%-0.5rem),transparent)] pt-2 pb-[max(env(safe-area-inset-bottom),1rem)]">
      {overlay && <div className="absolute inset-x-0 bottom-full mb-1">{overlay}</div>}
      {children}
    </div>
  );
}
