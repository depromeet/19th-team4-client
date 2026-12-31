import type { Element } from '@moun/api';
import { createContext, use, useLayoutEffect } from 'react';

import { smoothstep } from '@/shared/utils/easing';

import { introScene, mixParams, plainScene, type Scene } from '../utils/backdrop';
import { GrainBackground, type GrainParams } from '../utils/grain-background';

const BLEND_MS = 1_500;

/** 분석 화면과 결과 화면이 함께 쓰는 배경. 화면이 바뀌어도 이어서 움직인다. */
export class Backdrop {
  private background: GrainBackground | null = null;
  private scene: Scene = plainScene;
  private shownAt = 0;
  private introAt: number | null = null;
  /** 마지막으로 그린 값과, 지금 장면으로 바뀌기 시작한 값 */
  private params: GrainParams | null = null;
  private from: GrainParams | null = null;

  /** blend 면 지금 배경에서 서서히 바뀐다. */
  show(scene: Scene, { blend = false } = {}) {
    this.scene = scene;
    this.shownAt = performance.now();
    this.introAt = null;
    this.from = blend ? this.params : null;
  }

  /** 11-1 배경으로 바꾼다. 로딩에서 미리 바꾸기 시작했으면 이어서 쓴다. */
  showIntro(element: Element | undefined) {
    if (this.introAt !== null) return;
    this.show(introScene(element), { blend: true });
    this.background?.ripple();
    this.introAt = this.shownAt;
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
        const frame = this.scene();
        this.params = this.from
          ? mixParams(this.from, frame.params, smoothstep(0, BLEND_MS, now - this.shownAt))
          : frame.params;
        return { ...frame, params: this.params };
      },
      still,
    );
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
export function useBackdropScene(scene: Scene) {
  const backdrop = useBackdrop();
  useLayoutEffect(() => {
    backdrop?.show(scene);
  }, [backdrop, scene]);
}
