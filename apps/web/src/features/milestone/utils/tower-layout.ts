import { hashId } from '@/shared/utils/tower-height';

/** 마일스톤 화면의 돌 너비 (홈 돌 100px 의 2.3배) */
export const SCENE_STONE = 141;
/** 홈 돌탑과 같은 겹침 비율 (100px 돌에 45px 간격) */
export const STONE_STEP_RATIO = 0.45;

/** 좌우 흔들림: 돌 너비의 ±1~8%, 주춧돌은 가운데. shortcut: 서버가 값을 내려주면 그 값을 쓴다. */
export function stoneSway(stone: { id: number; type?: string }) {
  if (stone.type === 'FOUNDATION') return 0;
  const hash = hashId(stone.id, 1);
  const amount = 1 + (hash % 8);
  return ((hash >>> 3) % 2 ? 1 : -1) * (amount / 100);
}
