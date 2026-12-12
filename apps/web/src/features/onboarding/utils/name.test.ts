import { hasInvalidNameCharacter, isValidName } from '@/features/onboarding/utils/name';

describe('hasInvalidNameCharacter', () => {
  it('한글·영문·공백은 허용하고, 조합 중인 자모도 오류로 보지 않는다', () => {
    expect(hasInvalidNameCharacter('김하늘')).toBe(false);
    expect(hasInvalidNameCharacter('Sky Kim')).toBe(false);
    expect(hasInvalidNameCharacter('김ㅎ')).toBe(false);
  });

  it('숫자·특수문자·이모지가 섞이면 오류', () => {
    expect(hasInvalidNameCharacter('김하늘2!')).toBe(true);
    expect(hasInvalidNameCharacter('하늘😀')).toBe(true);
    expect(hasInvalidNameCharacter('sky_kim')).toBe(true);
  });
});

describe('isValidName', () => {
  it('공백만 있거나 허용하지 않는 문자가 있으면 통과하지 않는다', () => {
    expect(isValidName('')).toBe(false);
    expect(isValidName('   ')).toBe(false);
    expect(isValidName('김하늘2')).toBe(false);
    expect(isValidName('김ㅎ')).toBe(false);
    expect(isValidName(' 김하늘 ')).toBe(true);
  });
});
