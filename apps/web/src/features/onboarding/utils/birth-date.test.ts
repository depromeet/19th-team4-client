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

  it('음력 30일은 그 달(평달·윤달)에 있을 때만 통과한다', () => {
    // 2025년 음력 2월은 29일까지, 3월은 30일까지
    expect(getBirthDateStatus('2025.02.30', 'LUNAR', today)).toBe('nonexistent');
    expect(getBirthDateStatus('2025.03.30', 'LUNAR', today)).toBe('valid');
  });

  it('오늘은 한국 시간으로 판단한다', () => {
    // UTC 12월 6일 15시 = 한국 12월 7일 0시
    const midnight = new Date('2026-12-06T15:00:00Z');
    expect(getBirthDateStatus('2026.12.07', 'SOLAR', midnight)).toBe('valid');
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

  it('음력 입력도 오늘을 음력으로 바꿔 비교한다', () => {
    // 양력 2026.01.01 = 음력 2025.11.13, 음력 2025.12.01 = 양력 2026.01.19
    const newYear = new Date(2026, 0, 1);
    expect(getBirthDateStatus('2025.12.01', 'LUNAR', newYear)).toBe('future');
    expect(getBirthDateStatus('2025.11.13', 'LUNAR', newYear)).toBe('valid');
    expect(getBirthDateStatus('2025.11.14', 'LUNAR', newYear)).toBe('future');
    expect(getBirthDateStatus('2026.01.01', 'LUNAR', newYear)).toBe('future');
  });

  it('같은 날짜의 양력·음력 표현이 모두 미래면 거부한다', () => {
    const newYear = new Date(2026, 0, 1);
    // 양력 2026.01.19 == 음력 2025.12.01
    expect(getBirthDateStatus('2026.01.19', 'SOLAR', newYear)).toBe('future');
    expect(getBirthDateStatus('2025.12.01', 'LUNAR', newYear)).toBe('future');
  });

  it('윤달 이후 음력 날짜도 오늘 기준으로 비교한다', () => {
    // 양력 2025.07.25 = 음력 2025 윤6월 1일
    const leap = new Date(2025, 6, 25);
    expect(getBirthDateStatus('2025.06.30', 'LUNAR', leap)).toBe('valid');
    expect(getBirthDateStatus('2025.07.01', 'LUNAR', leap)).toBe('future');
  });
});
