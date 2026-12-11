import { missionCaption, rerollNotice } from './mission';

describe('missionCaption', () => {
  it('기운·시간·추천 시간대를 잇는다', () => {
    expect(
      missionCaption({ element: 'WOOD', durationMinutes: 1, recommendedTime: 'MORNING' }),
    ).toBe('木 채우기 · 1분 · 오전 추천');
    expect(
      missionCaption({ element: 'FIRE', durationMinutes: 3, recommendedTime: 'ANYTIME' }),
    ).toBe('火 채우기 · 3분 · 언제든');
  });
});

describe('rerollNotice', () => {
  it('남은 횟수가 없으면 다 썼다고 알린다', () => {
    expect(rerollNotice(1)).toBe('오늘 다시 뽑기 1회 남았어요');
    expect(rerollNotice(0)).toBe('오늘 다시 뽑기를 모두 사용했어요');
  });
});
