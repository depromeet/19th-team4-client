import type { Element } from '@moun/api';

import { smoothstep } from './easing';
import type { GrainParams, GrainScene } from './grain-background';

type Colors = Pick<GrainParams, 'c0' | 'c1' | 'c2' | 'c3' | 'cL'>;

function colors(c1: string, c2: string, c3: string, cL: string): Colors {
  const rgb = (hex: string) =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  return { c0: [1, 1, 1], c1: rgb(c1), c2: rgb(c2), c3: rgb(c3), cL: rgb(cL) };
}

/** Figma 「오행별 돌과 배경색」 */
const ELEMENT_COLORS: Record<Element, Colors> = {
  WOOD: colors('#a9dcae', '#bfe3b0', '#d3e6b4', '#e2f3cf'),
  FIRE: colors('#ffb08f', '#ffc58c', '#ffad9d', '#ffdcb8'),
  EARTH: colors('#ebc49a', '#f3d79c', '#ecc7a6', '#f8ebc6'),
  METAL: colors('#c9d2d8', '#dcdfea', '#f0cfdb', '#d5eae6'),
  WATER: colors('#9cc6f8', '#a2e0ee', '#b4b8f5', '#c9ecfb'),
};
/** 색이 들지 않는 화면의 옅은 배경 */
const PLAIN_COLORS = colors('#dfe4f6', '#f8e3eb', '#dcf0ed', '#f3f1f8');
/** 11-1 신금 돌빛. 시안에 없는 오행은 그 기운의 배경색을 쓴다. */
const INTRO_COLORS = {
  ...ELEMENT_COLORS,
  METAL: colors('#a9b4e4', '#f2b9cc', '#a8dfd9', '#ffffff'),
};

const LOADING_COLORS = colors('#6f8fe0', '#3f9ff0', '#5fe0cf', '#e8f7ff');

const FORM = {
  bgTint: 1,
  blobSize: 0.3,
  irregular: 2,
  softness: 1,
  rim: 0.35,
  distort: 1.5,
  gradSpeed: 3,
  flowSpeed: 1.4,
  edgeGlow: 2,
};
const LOADING_SCATTER = 40;
const INTRO_SCATTER = 10;
const READING = {
  bgTint: 0.12,
  scatter: 8,
  blobSize: 0.9,
  formY: 0,
  irregular: 3,
  softness: 4,
  rim: 0,
  distort: 0.6,
  gradSpeed: 5,
  flowSpeed: 3,
  edgeGlow: 0.3,
};
const CHANGE_MS = 1_500;

function mix<T extends number | readonly number[]>(from: T, to: T, t: number): T {
  return (
    typeof from === 'number'
      ? from + ((to as number) - from) * t
      : from.map((value, i) => value + ((to as readonly number[])[i]! - value) * t)
  ) as T;
}

function mixParams<T extends Partial<GrainParams>>(from: T, to: T, t: number): T {
  if (t <= 0) return from;
  if (t >= 1) return to;
  return Object.fromEntries(
    Object.entries(to).map(([key, value]) => [key, mix(from[key as keyof T] as number, value, t)]),
  ) as T;
}

/** 덩어리를 첫 화면 돌과 같은 높이에 둔다. */
const formY = () => (window.innerHeight <= 770 ? -0.03 : -0.075);

export const loadingScene: GrainScene = () => ({
  params: { ...FORM, ...LOADING_COLORS, scatter: LOADING_SCATTER, formY: formY() },
  level: 0.95,
});

/** 로딩의 색이 걷히며 내 돌의 색으로 바뀐다. */
export function introScene(element: Element | undefined, from: GrainParams | null): GrainScene {
  const startedAt = performance.now();
  return (now) => {
    const to = {
      ...FORM,
      ...(element ? INTRO_COLORS[element] : PLAIN_COLORS),
      scatter: INTRO_SCATTER,
      formY: formY(),
    };
    return {
      params: from ? mixParams(from, to, smoothstep(0, CHANGE_MS, now - startedAt)) : to,
      level: 0.38,
    };
  };
}

/** 읽는 화면. 색이 드는 화면에 다가간 만큼 그 기운의 색이 스민다. */
export function readingScene(
  position: { get: () => number },
  tones: readonly (Element | undefined)[],
  from: GrainParams | null,
): GrainScene {
  const startedAt = performance.now();
  return (now) => {
    const at = position.get();
    let amount = 0;
    let tone: Element | undefined;
    tones.forEach((candidate, i) => {
      const closeness = 1 - Math.abs(at - i);
      if (!candidate || closeness <= amount) return;
      amount = closeness;
      tone = candidate;
    });
    const to: GrainParams = {
      ...READING,
      ...(tone
        ? mixParams(PLAIN_COLORS, ELEMENT_COLORS[tone], smoothstep(0, 1, amount))
        : PLAIN_COLORS),
    };
    return {
      params: from ? mixParams(from, to, smoothstep(0, CHANGE_MS, now - startedAt)) : to,
      level: 0.12 + (amount > 0.5 ? 0.32 : 0),
    };
  };
}

/** 오류 안내처럼 돌이 없는 화면 */
export const plainScene: GrainScene = () => ({
  params: { ...READING, ...PLAIN_COLORS },
  level: 0.12,
});
