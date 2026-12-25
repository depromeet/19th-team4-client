'use client';

import { useEffect, useEffectEvent, useRef } from 'react';

import {
  GrainBackground,
  INTRO_MS,
  type GrainStage,
} from '@/features/onboarding/utils/grain-background';

/** 진입 모션은 첫 질문에 처음 들어왔을 때 한 번만 보여준다. */
let introPlayed = false;

type GrainCanvasProps = { stage: GrainStage; loading: boolean };

/** 부모를 가득 채우는 그레인 그라데이션. WebGL 을 쓸 수 없으면 정지한 CSS 그라데이션을 보여준다. */
export function GrainCanvas({ stage, loading }: GrainCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backgroundRef = useRef<GrainBackground>(null);

  const createBackground = useEffectEvent(
    (canvas: HTMLCanvasElement) =>
      new GrainBackground(canvas, {
        stage,
        loading,
        intro: stage === 1 && !introPlayed,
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
    const introTimer = setTimeout(() => {
      introPlayed = true;
    }, INTRO_MS);
    return () => {
      clearTimeout(introTimer);
      background.destroy();
      backgroundRef.current = null;
    };
  }, []);

  useEffect(() => {
    backgroundRef.current?.setStage(stage);
  }, [stage]);

  useEffect(() => {
    backgroundRef.current?.setLoading(loading);
  }, [loading]);

  return (
    <div
      ref={wrapperRef}
      className="absolute inset-0 data-fallback:bg-[linear-gradient(180deg,#cfe3ff,#e6fbf7)]"
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
