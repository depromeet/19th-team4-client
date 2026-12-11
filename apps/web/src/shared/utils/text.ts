/**
 * 글자 수. API(JSON Schema maxLength)와 같이 코드 포인트로 센다.
 * (string.length 와 input maxLength 는 이모지를 2자로 센다)
 */
export function textLength(text: string) {
  return Array.from(text).length;
}

/** URL·저장소에서 읽은 리소스 id 가 API 형식(영문·숫자·-·_)인지 */
export function isResourceId(value: unknown): value is string {
  return typeof value === 'string' && /^[\w-]{1,100}$/.test(value);
}
