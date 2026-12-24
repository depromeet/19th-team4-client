import { crossedMilestone, findMilestone, MILESTONES } from '@/features/milestone/utils/milestones';

describe('crossedMilestone', () => {
  it('기준에 처음 닿거나 넘는 순간의 단계를 고른다', () => {
    expect(crossedMilestone(175, 200)?.label).toBe('20cm');
    expect(crossedMilestone(199, 226)?.label).toBe('20cm');
    expect(crossedMilestone(974, 1002)?.label).toBe('1m');
    expect(crossedMilestone(4980, 5008)?.label).toBe('5m');
  });

  it('기준 전이거나 이미 넘은 뒤에는 고르지 않는다', () => {
    expect(crossedMilestone(170, 199)).toBeUndefined();
    expect(crossedMilestone(200, 228)).toBeUndefined();
    expect(crossedMilestone(5000, 5030)).toBeUndefined();
  });

  it('한 번에 두 단계를 넘으면 높은 단계를 고른다', () => {
    expect(crossedMilestone(190, 510)?.label).toBe('50cm');
  });

  it('단계는 6개이고 cm 로 찾는다', () => {
    expect(MILESTONES.map((m) => m.label)).toEqual(['20cm', '50cm', '1m', '1.8m', '3m', '5m']);
    expect(findMilestone(180)?.copy).toBe('냉장고 높이만큼\n쌓았어요');
    expect(findMilestone(30)).toBeUndefined();
  });
});
