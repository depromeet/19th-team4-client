import { missionCaption, redrawNotice } from './mission';

describe('missionCaption', () => {
  it('기운·시간·추천 시간대를 잇는다', () => {
    expect(
      missionCaption({ element: 'WOOD', durationMinutes: 1, recommendedTime: '오전 추천' }),
    ).toBe('木 채우기 · 1분 · 오전 추천');
    expect(missionCaption({ element: 'FIRE', durationMinutes: 3, recommendedTime: '언제든' })).toBe(
      '火 채우기 · 3분 · 언제든',
    );
  });
});

describe('redrawNotice', () => {
  it('남은 횟수가 없으면 다 썼다고 알린다', () => {
    expect(redrawNotice(1)).toBe('오늘 다시 뽑기 1회 남았어요');
    expect(redrawNotice(0)).toBe('오늘 다시 뽑기를 모두 사용했어요');
  });
});
