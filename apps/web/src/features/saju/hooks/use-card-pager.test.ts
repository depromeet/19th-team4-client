import { settleDirection } from './use-card-pager';

it.each([
  ['조금 밀고 멈추면 제자리로 돌아온다', 0.19, 0, 0],
  ['20% 넘게 밀면 다음으로 간다', 0.21, 0, 1],
  ['20% 넘게 당기면 이전으로 간다', -0.21, 0, -1],
  ['조금이라도 빠르게 튕기면 넘어간다', 0.05, 0.3, 1],
  ['끌던 방향과 반대로 튕기면 돌아온다', 0.15, -0.3, 0],
  ['많이 밀었어도 반대로 튕기면 돌아온다', 0.4, -0.5, 0],
])('%s', (_, distance, speed, direction) => {
  expect(settleDirection(distance, speed)).toBe(direction);
});
