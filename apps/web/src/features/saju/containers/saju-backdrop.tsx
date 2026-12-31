'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

import { Backdrop, BackdropContext } from '../hooks/use-backdrop';

/** 분석과 결과 화면 뒤에 계속 떠 있는 배경 */
export function SajuBackdrop({ children }: { children: ReactNode }) {
  const [backdrop] = useState(() => new Backdrop());
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => backdrop.mount(canvasRef.current!), [backdrop]);

  return (
    <BackdropContext value={backdrop}>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="fixed inset-0 -z-1 size-full bg-background-normal"
      />
      {children}
    </BackdropContext>
  );
}
