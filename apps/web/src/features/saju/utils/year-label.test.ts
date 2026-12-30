import { yearLabel } from './year-label';

it.each([
  ['2026-12-31T14:59:59Z', '올해', '내년'],
  // 한국은 새해가 됐다.
  ['2026-12-31T15:00:00Z', '작년', '올해'],
])('%s 에 2026년은 %s, 2027년은 %s 로 부른다', (now, past, target) => {
  expect(yearLabel(2026, new Date(now))).toBe(past);
  expect(yearLabel(2027, new Date(now))).toBe(target);
});

it('두 해 넘게 떨어지면 연도를 그대로 쓴다', () => {
  expect(yearLabel(2026, new Date('2028-03-01'))).toBe('2026년');
});
