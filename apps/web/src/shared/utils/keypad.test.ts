import { formatDateInput, formatTimeInput } from '@/shared/utils/digit-input';

import { pressKeypad, type KeypadKey } from './keypad';

function type(keys: KeypadKey[], format = formatDateInput, value = '') {
  return keys.reduce((current, key) => {
    const end = current.length;
    return pressKeypad(current, { start: end, end }, key, format).value;
  }, value);
}

it('끝에서 누르면 구분 기호를 넣어 채우고, 다 찬 뒤에는 더 쓰지 않는다', () => {
  expect(type(['2', '0', '0', '1', '0', '1', '1', '8'])).toBe('2001.01.18');
  expect(type(['9'], formatDateInput, '2001.01.18')).toBe('2001.01.18');
  expect(type(['2', '1', '0', '5'], formatTimeInput)).toBe('21:05');
});

it('지우기는 숫자를 하나씩 지우고 구분 기호는 남기지 않는다', () => {
  expect(type(['delete'], formatDateInput, '2001.0')).toBe('2001');
  expect(type(['delete'], formatDateInput, '')).toBe('');
});

it('가운데에서 누르거나 골라서 바꾸면 그 자리를 고치고 커서도 따라간다', () => {
  expect(pressKeypad('2001.01.18', { start: 4, end: 4 }, 'delete', formatDateInput)).toEqual({
    value: '2000.11.8',
    caret: 3,
  });
  expect(pressKeypad('2001.01.18', { start: 5, end: 7 }, '9', formatDateInput)).toEqual({
    value: '2001.91.8',
    caret: 6,
  });
});
