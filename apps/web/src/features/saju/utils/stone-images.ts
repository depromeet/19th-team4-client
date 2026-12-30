import { queryOptions } from '@tanstack/react-query';

import type { ResultView } from './result-view';

type StoneSource = { src: string | null; fieldName: string };
export type LoadedStone = StoneSource & {
  /** 높이 / 너비 */
  ratio: number;
};
export type LoadedStones = Record<keyof ResultView['stones'], LoadedStone>;

/** 이미지가 늦으면 더 기다리지 않는다. */
const TIMEOUT_MS = 5_000;
const EMPTY_RATIO = 0.8;

async function loadRatio(src: string) {
  const image = new Image();
  image.src = src;
  const loaded = await Promise.race([
    image.decode().then(
      () => true,
      () => false,
    ),
    new Promise<false>((resolve) => setTimeout(() => resolve(false), TIMEOUT_MS)),
  ]);
  return loaded ? image.naturalHeight / image.naturalWidth : null;
}

/** 돌은 화면이 바뀌어도 이어지므로 모두 받은 뒤에 결과를 연다. */
async function loadStones(stones: ResultView['stones']): Promise<LoadedStones> {
  const loaded = await Promise.all(
    Object.entries(stones).map(async ([key, { src, fieldName }]) => {
      const ratio = src ? await loadRatio(src) : null;
      return [key, { src: ratio ? src : null, fieldName, ratio: ratio ?? EMPTY_RATIO }] as const;
    }),
  );
  return Object.fromEntries(loaded) as LoadedStones;
}

export const stonesQuery = (stones: ResultView['stones'] | undefined) =>
  queryOptions({ queryKey: ['saju-stones', stones], queryFn: () => loadStones(stones!) });
