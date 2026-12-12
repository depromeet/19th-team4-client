import { birthLine } from './profile';

describe('birthLine', () => {
  it('생년월일·시간·달력·성별을 잇는다', () => {
    expect(
      birthLine({
        birthDate: '2001-01-18',
        birthTime: '21:05',
        calendarType: 'SOLAR',
        gender: 'FEMALE',
      }),
    ).toBe('2001.01.18 21:05 · 양력 · 여성');
    expect(
      birthLine({
        birthDate: '2000-02-30',
        birthTime: null,
        calendarType: 'LUNAR',
        gender: 'MALE',
      }),
    ).toBe('2000.02.30 (시간 모름) · 음력 · 남성');
  });
});
