import type { ChangeEvent } from 'react';

/**
 * 입력값에 구분 기호(점·콜론)를 넣고 커서를 쓰던 자리에 둔다.
 * 그대로 두면 값이 다시 써지면서 가운데를 고칠 때 커서가 끝으로 밀린다.
 */
export function formatDigits(
  { currentTarget: input }: ChangeEvent<HTMLInputElement>,
  format: (value: string) => string,
) {
  const next = format(input.value);
  if (next === input.value) return next;

  const typed = input.value.slice(0, input.selectionStart ?? undefined).replace(/\D/g, '').length;
  let caret = 0;
  for (let count = 0; caret < next.length && count < typed; caret++) {
    if (/\d/.test(next[caret]!)) count++;
  }
  // React 가 같은 값을 다시 쓰지 않도록 먼저 넣는다.
  input.value = next;
  input.setSelectionRange(caret, caret);
  return next;
}
