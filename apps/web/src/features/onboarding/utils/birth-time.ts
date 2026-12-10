/** 태어난 시간 검증 결과. incomplete 는 오류 문구 없이 다음 버튼만 비활성 */
export type BirthTimeStatus = 'valid' | 'incomplete' | 'out-of-range';

/** 입력값에서 숫자만 남겨 HH:MM 형태로 이어 붙인다. (입력 중인 값도 그대로 포맷) */
export function formatBirthTimeInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);

  if (digits.length <= 2) {
    return digits;
  }
  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

/** 00:00 ~ 23:59 범위의 HH:MM 인지 확인한다. */
export function getBirthTimeStatus(value: string): BirthTimeStatus {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) {
    return 'incomplete';
  }
  return Number(match[1]) <= 23 && Number(match[2]) <= 59 ? 'valid' : 'out-of-range';
}

export function isValidBirthTime(value: string): boolean {
  return getBirthTimeStatus(value) === 'valid';
}
