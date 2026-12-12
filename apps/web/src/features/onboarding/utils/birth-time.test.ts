import { getBirthTimeStatus } from '@/features/onboarding/utils/birth-time';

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
