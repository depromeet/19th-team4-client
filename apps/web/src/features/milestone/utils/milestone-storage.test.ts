import { isMilestoneSeen, markMilestoneSeen } from '@/features/milestone/utils/milestone-storage';

beforeEach(() => localStorage.clear());

it('띄운 단계는 소원별로 남는다', () => {
  expect(isMilestoneSeen(1, 20)).toBe(false);
  markMilestoneSeen(1, 20);
  expect(isMilestoneSeen(1, 20)).toBe(true);
  expect(isMilestoneSeen(2, 20)).toBe(false);
});
