import type { Element } from '@moun/api';
import { createContext, use, useLayoutEffect } from 'react';

import { introScene, plainScene } from '../utils/backdrop';
import { GrainBackground, type GrainParams, type GrainScene } from '../utils/grain-background';

/** 분석 화면과 결과 화면이 함께 쓰는 배경. 화면이 바뀌어도 이어서 움직인다. */
export class Backdrop {
  /** 마지막으로 그린 값. 다음 장면은 여기서 이어서 바뀐다. */
  params: GrainParams | null = null;
  private background: GrainBackground | null = null;
  private scene: GrainScene = plainScene;
  private loading = false;
  private introAt: number | null = null;

  show(scene: GrainScene, { loading = false, ripple = false } = {}) {
    this.scene = scene;
    this.loading = loading;
    this.introAt = null;
    if (!this.background) return;
    this.background.loading = loading;
    if (ripple) this.background.ripple();
  }

  /** 11-1 배경으로 바꾼다. 로딩에서 미리 바꾸기 시작했으면 이어서 쓴다. */
  showIntro(element: Element | undefined) {
    if (this.introAt !== null) return;
    this.show(introScene(element, this.params), { ripple: true });
    this.introAt = performance.now();
  }

  /** 첫 화면 배경으로 바뀌기 시작하고 지난 시간(초) */
  introElapsed() {
    return this.introAt === null ? 0 : (performance.now() - this.introAt) / 1000;
  }

  mount(canvas: HTMLCanvasElement) {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const background = new GrainBackground(
      canvas,
      (now) => {
        const frame = this.scene(now);
        this.params = frame.params;
        return frame;
      },
      still,
    );
    background.loading = this.loading;
    this.background = background;

    const light = window.matchMedia('(prefers-color-scheme: light)');
    const syncTheme = () => {
      background.dark = getComputedStyle(canvas).colorScheme !== 'light';
    };
    syncTheme();
    light.addEventListener('change', syncTheme);
    return () => {
      light.removeEventListener('change', syncTheme);
      background.destroy();
      this.background = null;
      this.params = null;
      this.introAt = null;
    };
  }
}

export const BackdropContext = createContext<Backdrop | null>(null);

export function useBackdrop() {
  return use(BackdropContext);
}

/** 이 화면이 보이는 동안 쓸 배경을 고른다. */
export function useBackdropScene(scene: GrainScene, { loading = false } = {}) {
  const backdrop = useBackdrop();
  useLayoutEffect(() => {
    backdrop?.show(scene, { loading });
  }, [backdrop, loading, scene]);
}
