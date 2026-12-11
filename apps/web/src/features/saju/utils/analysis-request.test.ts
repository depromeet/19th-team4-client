import { toAnalysisRequest } from './analysis-request';

describe('toAnalysisRequest', () => {
  it('프로필과 고민 분야를 서버 요청 형식으로 바꾼다', () => {
    const profile = {
      name: '모운',
      gender: 'FEMALE',
      birth: { date: '1999-03-02', time: null, calendar: 'LUNAR' },
    } as const;

    expect(toAnalysisRequest('key', profile, 'MONEY')).toEqual({
      requestKey: 'key',
      name: '모운',
      gender: 'FEMALE',
      birthDate: '1999-03-02',
      calendarType: 'LUNAR',
      leapMonth: false,
      birthTime: null,
      concernCategory: 'WEALTH',
    });
  });
});
