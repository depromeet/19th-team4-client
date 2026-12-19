import { getBirthDateStatus } from '@/features/onboarding/utils/birth-date';

describe('getBirthDateStatus', () => {
  const today = new Date(2026, 11, 6);

  it('8자리를 다 입력하지 않으면 incomplete', () => {
    expect(getBirthDateStatus('', 'SOLAR', { today })).toBe('incomplete');
    expect(getBirthDateStatus('2001.01', 'SOLAR', { today })).toBe('incomplete');
  });

  it('양력은 윤년을 포함해 실제로 있는 날짜만 통과한다', () => {
    expect(getBirthDateStatus('2001.01.18', 'SOLAR', { today })).toBe('valid');
    expect(getBirthDateStatus('2000.02.29', 'SOLAR', { today })).toBe('valid');
    expect(getBirthDateStatus('2001.02.29', 'SOLAR', { today })).toBe('nonexistent');
    expect(getBirthDateStatus('2001.02.30', 'SOLAR', { today })).toBe('nonexistent');
    expect(getBirthDateStatus('2001.04.31', 'SOLAR', { today })).toBe('nonexistent');
    expect(getBirthDateStatus('2001.13.01', 'SOLAR', { today })).toBe('nonexistent');
    expect(getBirthDateStatus('2001.00.10', 'SOLAR', { today })).toBe('nonexistent');
  });

  it('한국 음력의 작은달과 윤달을 구분한다', () => {
    expect(getBirthDateStatus('2017.01.30', 'LUNAR', { today })).toBe('nonexistent');
    expect(getBirthDateStatus('2023.02.30', 'LUNAR', { today })).toBe('valid');
    expect(getBirthDateStatus('2023.02.30', 'LUNAR', { today, leapMonth: true })).toBe(
      'nonexistent',
    );
    expect(getBirthDateStatus('2023.02.01', 'LUNAR', { today, leapMonth: true })).toBe('valid');
    expect(getBirthDateStatus('2024.02.01', 'LUNAR', { today, leapMonth: true })).toBe(
      'nonexistent',
    );
    expect(getBirthDateStatus('2001.02.31', 'LUNAR', { today })).toBe('nonexistent');
  });

  it('1900년 1월 1일 이전은 지원 범위 밖', () => {
    expect(getBirthDateStatus('1899.12.31', 'SOLAR', { today })).toBe('out-of-range');
    expect(getBirthDateStatus('1900.01.01', 'SOLAR', { today })).toBe('valid');
  });

  it('오늘까지는 통과하고 미래 날짜는 future', () => {
    expect(getBirthDateStatus('2026.12.06', 'SOLAR', { today })).toBe('valid');
    expect(getBirthDateStatus('2026.12.07', 'SOLAR', { today })).toBe('future');
    expect(getBirthDateStatus('2030.01.18', 'SOLAR', { today })).toBe('future');
  });

  it('음력 생일을 양력으로 바꿔 오늘과 비교한다', () => {
    // 양력 2026.01.01 = 음력 2025.11.13, 음력 2025.12.01 = 양력 2026.01.19
    const newYear = new Date(2026, 0, 1);
    expect(getBirthDateStatus('2025.12.01', 'LUNAR', { today: newYear })).toBe('future');
    expect(getBirthDateStatus('2025.11.13', 'LUNAR', { today: newYear })).toBe('valid');
    expect(getBirthDateStatus('2025.11.14', 'LUNAR', { today: newYear })).toBe('future');
    expect(getBirthDateStatus('2026.01.01', 'LUNAR', { today: newYear })).toBe('future');
  });

  it('같은 날짜의 양력·음력 표현이 모두 미래면 거부한다', () => {
    const newYear = new Date(2026, 0, 1);
    // 양력 2026.01.19 == 음력 2025.12.01
    expect(getBirthDateStatus('2026.01.19', 'SOLAR', { today: newYear })).toBe('future');
    expect(getBirthDateStatus('2025.12.01', 'LUNAR', { today: newYear })).toBe('future');
  });

  it('윤달 이후 음력 날짜도 오늘 기준으로 비교한다', () => {
    // 양력 2025.07.25 = 음력 2025 윤6월 1일
    const leap = new Date(2025, 6, 25);
    expect(getBirthDateStatus('2025.06.30', 'LUNAR', { today: leap })).toBe('valid');
    expect(getBirthDateStatus('2025.07.01', 'LUNAR', { today: leap })).toBe('future');
  });
});
