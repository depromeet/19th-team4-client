import { formatBirthTimeInput, getBirthTimeStatus } from '@/features/onboarding/utils/birth-time';

describe('formatBirthTimeInput', () => {
  it.each([
    ['', ''],
    ['2', '2'],
    ['21', '21'],
    ['210', '21:0'],
    ['2105', '21:05'],
    ['21059', '21:05'],
    ['21:05', '21:05'],
    ['21:', '21'],
  ])('%s → %s', (input, expected) => {
    expect(formatBirthTimeInput(input)).toBe(expected);
  });
});

describe('getBirthTimeStatus', () => {
  it('00:00 ~ 23:59 만 통과하고, 4자리 미만은 incomplete', () => {
    expect(getBirthTimeStatus('00:00')).toBe('valid');
    expect(getBirthTimeStatus('23:59')).toBe('valid');
    expect(getBirthTimeStatus('24:00')).toBe('out-of-range');
    expect(getBirthTimeStatus('25:70')).toBe('out-of-range');
    expect(getBirthTimeStatus('12:60')).toBe('out-of-range');
    expect(getBirthTimeStatus('21:0')).toBe('incomplete');
    expect(getBirthTimeStatus('')).toBe('incomplete');
  });
});
