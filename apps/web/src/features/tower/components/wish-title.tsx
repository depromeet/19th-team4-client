import type { ReactNode } from 'react';

/** 소원 선택 화면들의 큰 제목 (Figma 26px Bold) */
export function WishTitle({ children }: { children: ReactNode }) {
  return <h1 className="text-display whitespace-pre-line">{children}</h1>;
}
