import { birthLine } from './profile';

describe('birthLine', () => {
  it('생년월일·시간·달력·성별을 잇는다', () => {
    expect(
      birthLine({
        birth: { date: '2001-01-18', time: '21:05', calendar: 'SOLAR' },
        gender: 'FEMALE',
      }),
    ).toBe('2001.01.18 21:05 · 양력 · 여성');
    expect(
      birthLine({ birth: { date: '2000-02-30', time: null, calendar: 'LUNAR' }, gender: 'MALE' }),
    ).toBe('2000.02.30 (시간 모름) · 음력 · 남성');
  });
});
