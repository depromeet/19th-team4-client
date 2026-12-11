import { wishTextSchema } from './wish';

describe('wishTextSchema', () => {
  it('앞뒤 공백을 지우고 1–20자만 받는다', () => {
    expect(wishTextSchema.parse('가'.repeat(20))).toBe('가'.repeat(20));
    expect(wishTextSchema.parse('  올해 안에 최종 합격하기 ')).toBe('올해 안에 최종 합격하기');
    expect(wishTextSchema.safeParse('   ').success).toBe(false);
    expect(wishTextSchema.safeParse('가'.repeat(21)).success).toBe(false);
    expect(wishTextSchema.safeParse('🍀'.repeat(20)).success).toBe(true);
  });
});
