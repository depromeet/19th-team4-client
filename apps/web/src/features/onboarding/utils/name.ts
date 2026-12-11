/**
 * 이름에 쓸 수 있는 문자: 한글(조합 중인 자모 포함)·영문·공백.
 * 숫자·특수문자·이모지가 섞이면 오류로 본다.
 */
const ALLOWED_NAME_PATTERN = /^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z ]*$/;

export function hasInvalidNameCharacter(name: string): boolean {
  return !ALLOWED_NAME_PATTERN.test(name);
}

/** 다음 단계로 넘어갈 수 있는 이름인지 (앞뒤 공백 제외 1자 이상, 허용 문자만) */
export function isValidName(name: string): boolean {
  return name.trim().length > 0 && !hasInvalidNameCharacter(name);
}
