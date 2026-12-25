'use client';

import { useEffect, useEffectEvent, useRef } from 'react';

import { GrainBackground, type GrainStage } from '@/features/onboarding/utils/grain-background';

/** 부모를 가득 채우는 그레인 그라데이션. WebGL 을 쓸 수 없으면 정지한 CSS 그라데이션을 보여준다. */
export function GrainCanvas({ stage }: { stage: GrainStage }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backgroundRef = useRef<GrainBackground>(null);

  const createBackground = useEffectEvent(
    (canvas: HTMLCanvasElement) =>
      new GrainBackground(canvas, {
        stage,
        animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      }),
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const background = createBackground(canvas);
    backgroundRef.current = background;
    canvas.hidden = !background.supported;
    wrapperRef.current?.toggleAttribute('data-fallback', !background.supported);
    return () => {
      background.destroy();
      backgroundRef.current = null;
    };
  }, []);

  useEffect(() => {
    backgroundRef.current?.setStage(stage);
  }, [stage]);

  return (
    <div
      ref={wrapperRef}
      className="absolute inset-0 data-fallback:bg-[linear-gradient(180deg,#cfe3ff,#e6fbf7)]"
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
