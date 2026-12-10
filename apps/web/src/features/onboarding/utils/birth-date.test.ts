import { formatBirthDateInput, getBirthDateStatus } from '@/features/onboarding/utils/birth-date';

describe('formatBirthDateInput', () => {
  it.each([
    ['', ''],
    ['2001', '2001'],
    ['20010', '2001.0'],
    ['200101', '2001.01'],
    ['2001011', '2001.01.1'],
    ['20010118', '2001.01.18'],
    ['200101189', '2001.01.18'],
    ['2001.01.18', '2001.01.18'],
    ['2001-01-18', '2001.01.18'],
    ['2001.', '2001'],
  ])('%s → %s', (input, expected) => {
    expect(formatBirthDateInput(input)).toBe(expected);
  });
});

describe('getBirthDateStatus', () => {
  const today = new Date(2026, 11, 6);

  it('8자리를 다 입력하지 않으면 incomplete', () => {
    expect(getBirthDateStatus('', 'solar', today)).toBe('incomplete');
    expect(getBirthDateStatus('2001.01', 'solar', today)).toBe('incomplete');
  });

  it('양력은 윤년을 포함해 실제로 있는 날짜만 통과한다', () => {
    expect(getBirthDateStatus('2001.01.18', 'solar', today)).toBe('valid');
    expect(getBirthDateStatus('2000.02.29', 'solar', today)).toBe('valid');
    expect(getBirthDateStatus('2001.02.29', 'solar', today)).toBe('nonexistent');
    expect(getBirthDateStatus('2001.02.30', 'solar', today)).toBe('nonexistent');
    expect(getBirthDateStatus('2001.04.31', 'solar', today)).toBe('nonexistent');
    expect(getBirthDateStatus('2001.13.01', 'solar', today)).toBe('nonexistent');
    expect(getBirthDateStatus('2001.00.10', 'solar', today)).toBe('nonexistent');
  });

  it('음력은 30일까지 허용한다', () => {
    expect(getBirthDateStatus('2001.02.30', 'lunar', today)).toBe('valid');
    expect(getBirthDateStatus('2001.02.31', 'lunar', today)).toBe('nonexistent');
  });

  it('1900년 1월 1일 이전은 지원 범위 밖', () => {
    expect(getBirthDateStatus('1899.12.31', 'solar', today)).toBe('out-of-range');
    expect(getBirthDateStatus('1900.01.01', 'solar', today)).toBe('valid');
  });

  it('오늘까지는 통과하고 미래 날짜는 future', () => {
    expect(getBirthDateStatus('2026.12.06', 'solar', today)).toBe('valid');
    expect(getBirthDateStatus('2026.12.07', 'solar', today)).toBe('future');
    expect(getBirthDateStatus('2030.01.18', 'solar', today)).toBe('future');
  });
});
