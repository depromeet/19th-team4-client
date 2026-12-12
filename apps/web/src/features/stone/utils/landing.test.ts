import { isWithinLandingRange } from '@/features/stone/utils/landing';

it('목표에서 40px 이내일 때만 안착한다', () => {
  expect(isWithinLandingRange({ x: 24, y: 32 }, { x: 0, y: 0 })).toBe(true);
  expect(isWithinLandingRange({ x: 24, y: 33 }, { x: 0, y: 0 })).toBe(false);
  expect(isWithinLandingRange({ x: 100, y: 0 }, { x: 0, y: 0 })).toBe(false);
});
