/**
 * 이름에 쓸 수 있는 문자: 한글(조합 중인 자모 포함)·영문·공백.
 * 숫자·특수문자·이모지가 섞이면 오류로 본다.
 */
const ALLOWED_NAME_PATTERN = /^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z ]*$/;

export function hasInvalidNameCharacter(name: string): boolean {
  return !ALLOWED_NAME_PATTERN.test(name);
}

export function isValidName(name: string): boolean {
  return /^[가-힣a-zA-Z]+(?: +[가-힣a-zA-Z]+)*$/.test(name.trim());
}
