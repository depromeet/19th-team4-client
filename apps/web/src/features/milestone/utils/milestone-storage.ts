/** 소원별로 이미 띄운 마일스톤(cm). 서버가 기록하지 않아 기기에 남긴다. */
const STORAGE_KEY = 'moun-milestones-v1';

function read(): Record<string, number[]> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

export const isMilestoneSeen = (wishId: number, cm: number) =>
  read()[wishId]?.includes(cm) ?? false;

export function markMilestoneSeen(wishId: number, cm: number) {
  const state = read();
  state[wishId] = [...(state[wishId] ?? []), cm];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
