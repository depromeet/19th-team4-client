'use client';

import { useEffect, useEffectEvent, useRef } from 'react';

import { GrainBackground, type GrainStage, type GrainTheme } from '@/shared/utils/grain-background';

type GrainCanvasProps = {
  stage: GrainStage;
  /** 덩어리를 글자 아래로 내린다 (사주 분석 로딩) */
  sink?: boolean;
};

/** 화면에 실제로 적용된 테마. (라이트 시안이 없는 화면은 시스템 설정과 달리 다크다) */
function currentTheme(): GrainTheme {
  return getComputedStyle(document.documentElement).colorScheme === 'light' ? 'light' : 'dark';
}

/** 부모를 가득 채우는 그레인 그라데이션. WebGL 을 쓸 수 없으면 정지한 CSS 그라데이션을 보여준다. */
export function GrainCanvas({ stage, sink = false }: GrainCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backgroundRef = useRef<GrainBackground>(null);

  const createBackground = useEffectEvent(
    (canvas: HTMLCanvasElement) =>
      new GrainBackground(canvas, {
        stage,
        sink,
        theme: currentTheme(),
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

    const colorScheme = window.matchMedia('(prefers-color-scheme: light)');
    const syncTheme = () => background.setTheme(currentTheme());
    colorScheme.addEventListener('change', syncTheme);
    return () => {
      colorScheme.removeEventListener('change', syncTheme);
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
      className="absolute inset-0 data-fallback:bg-linear-to-b data-fallback:from-[#cfe3ff] data-fallback:to-[#e6fbf7] dark:data-fallback:from-[#12305f] dark:data-fallback:to-[#071020]"
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
