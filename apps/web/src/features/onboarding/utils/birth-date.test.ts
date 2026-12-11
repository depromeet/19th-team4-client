import { getBirthDateStatus } from '@/features/onboarding/utils/birth-date';

describe('getBirthDateStatus', () => {
  const today = new Date(2026, 11, 6);

  it('8자리를 다 입력하지 않으면 incomplete', () => {
    expect(getBirthDateStatus('', 'SOLAR', today)).toBe('incomplete');
    expect(getBirthDateStatus('2001.01', 'SOLAR', today)).toBe('incomplete');
  });

  it('양력은 윤년을 포함해 실제로 있는 날짜만 통과한다', () => {
    expect(getBirthDateStatus('2001.01.18', 'SOLAR', today)).toBe('valid');
    expect(getBirthDateStatus('2000.02.29', 'SOLAR', today)).toBe('valid');
    expect(getBirthDateStatus('2001.02.29', 'SOLAR', today)).toBe('nonexistent');
    expect(getBirthDateStatus('2001.02.30', 'SOLAR', today)).toBe('nonexistent');
    expect(getBirthDateStatus('2001.04.31', 'SOLAR', today)).toBe('nonexistent');
    expect(getBirthDateStatus('2001.13.01', 'SOLAR', today)).toBe('nonexistent');
    expect(getBirthDateStatus('2001.00.10', 'SOLAR', today)).toBe('nonexistent');
  });

  it('음력은 30일까지 허용한다', () => {
    expect(getBirthDateStatus('2001.02.30', 'LUNAR', today)).toBe('valid');
    expect(getBirthDateStatus('2001.02.31', 'LUNAR', today)).toBe('nonexistent');
  });

  it('1900년 1월 1일 이전은 지원 범위 밖', () => {
    expect(getBirthDateStatus('1899.12.31', 'SOLAR', today)).toBe('out-of-range');
    expect(getBirthDateStatus('1900.01.01', 'SOLAR', today)).toBe('valid');
  });

  it('오늘까지는 통과하고 미래 날짜는 future', () => {
    expect(getBirthDateStatus('2026.12.06', 'SOLAR', today)).toBe('valid');
    expect(getBirthDateStatus('2026.12.07', 'SOLAR', today)).toBe('future');
    expect(getBirthDateStatus('2030.01.18', 'SOLAR', today)).toBe('future');
  });
});
