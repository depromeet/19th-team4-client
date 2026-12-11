import { wishTextSchema } from './wish';

describe('wishTextSchema', () => {
  it('앞뒤 공백을 지우고 1–18자만 받는다', () => {
    expect(wishTextSchema.parse('가'.repeat(18))).toBe('가'.repeat(18));
    expect(wishTextSchema.parse('  올해 안에 최종 합격하기 ')).toBe('올해 안에 최종 합격하기');
    expect(wishTextSchema.safeParse('   ').success).toBe(false);
    expect(wishTextSchema.safeParse('가'.repeat(19)).success).toBe(false);
    expect(wishTextSchema.safeParse('🍀'.repeat(18)).success).toBe(true);
  });
});
