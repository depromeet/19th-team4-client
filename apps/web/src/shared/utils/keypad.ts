export const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'] as const;
export type KeypadKey = (typeof KEYPAD_DIGITS)[number] | 'delete';

type Selection = { start: number; end: number };

const digitsOf = (text: string) => text.replace(/\D/g, '');

/** 키패드로 누른 키를 커서 자리에 반영한 값과 다음 커서 위치. 구분 기호(점·콜론)는 건너뛴다. */
export function pressKeypad(
  value: string,
  { start, end }: Selection,
  key: KeypadKey,
  format: (value: string) => string,
) {
  let before = digitsOf(value.slice(0, start));
  if (key !== 'delete') before += key;
  else if (start === end) before = before.slice(0, -1);

  const next = format(before + digitsOf(value.slice(end)));
  let caret = 0;
  for (let count = 0; caret < next.length && count < before.length; caret++) {
    if (/\d/.test(next[caret]!)) count++;
  }
  return { value: next, caret };
}
