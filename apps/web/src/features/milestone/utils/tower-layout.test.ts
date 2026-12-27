import { stoneSway } from '@/features/milestone/utils/tower-layout';

describe('stoneSway', () => {
  it('돌 너비의 1~8% 만큼 왼쪽이나 오른쪽으로 흔들고, 같은 돌은 늘 같다', () => {
    const sways = Array.from({ length: 300 }, (_, id) => stoneSway({ id }));
    expect(sways.every((s) => Math.abs(s) >= 0.01 && Math.abs(s) <= 0.08)).toBe(true);
    expect(sways.some((s) => s < 0)).toBe(true);
    expect(sways.some((s) => s > 0)).toBe(true);
    expect(stoneSway({ id: 7 })).toBe(stoneSway({ id: 7 }));
  });

  it('주춧돌은 가운데에 둔다', () => {
    expect(stoneSway({ id: 1, type: 'FOUNDATION' })).toBe(0);
  });
});
