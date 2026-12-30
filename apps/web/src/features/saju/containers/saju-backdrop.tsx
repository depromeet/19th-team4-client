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
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-1 bg-background-normal">
        <canvas ref={canvasRef} className="size-full" />
      </div>
      {children}
    </BackdropContext>
  );
}
