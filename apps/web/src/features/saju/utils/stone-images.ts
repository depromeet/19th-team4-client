import { queryOptions } from '@tanstack/react-query';

import type { ResultView, StoneView } from './result-view';

export type LoadedStone = StoneView & {
  /** 높이 / 너비 */
  ratio: number;
};
export type LoadedStones = Record<keyof ResultView['stones'], LoadedStone>;

/** 이미지가 늦으면 더 기다리지 않고 연다. 돌은 도착하는 대로 보인다. */
const TIMEOUT_MS = 5_000;
const DEFAULT_RATIO = 0.8;

async function loadRatio(src: string | null) {
  if (!src) return DEFAULT_RATIO;
  const image = new Image();
  image.src = src;
  try {
    await Promise.race([
      image.decode(),
      new Promise((_, reject) => setTimeout(reject, TIMEOUT_MS)),
    ]);
    return image.naturalHeight / image.naturalWidth;
  } catch {
    return DEFAULT_RATIO;
  }
}

/** 돌은 화면이 바뀌어도 이어지므로 모두 받은 뒤에 결과를 연다. */
async function loadStones(stones: ResultView['stones']): Promise<LoadedStones> {
  const loaded = await Promise.all(
    Object.entries(stones).map(
      async ([key, stone]) => [key, { ...stone, ratio: await loadRatio(stone.src) }] as const,
    ),
  );
  return Object.fromEntries(loaded) as LoadedStones;
}

export const stonesQuery = (stones: ResultView['stones'] | undefined) =>
  queryOptions({
    queryKey: ['saju-stones', stones],
    queryFn: () => loadStones(stones!),
    // 읽는 중에 다시 받아 돌의 크기가 바뀌지 않게 한다.
    staleTime: Infinity,
  });
