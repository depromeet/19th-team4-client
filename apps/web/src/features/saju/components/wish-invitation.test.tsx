import { act, render } from '@testing-library/react';
import { Activity } from 'react';

import { WishInvitation } from './wish-invitation';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

// 안내 문구가 화면에 보이는 비율을 테스트에서 정한다.
let intersect: (ratio: number, height?: number) => void;
vi.stubGlobal(
  'IntersectionObserver',
  class {
    constructor(
      callback: (
        entries: { intersectionRatio: number; boundingClientRect: { height: number } }[],
      ) => void,
    ) {
      intersect = (ratio, height = 84) =>
        act(() => callback([{ intersectionRatio: ratio, boundingClientRect: { height } }]));
    }
    observe() {}
    disconnect() {}
  },
);

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('다 보인 지 3초 뒤 한 번만 넘어가고, 일부만 보이거나 앞 페이지로 가면 처음부터 다시 세며, 돌아와도 다시 넘기지 않는다', () => {
  const view = (mode: 'visible' | 'hidden') => (
    <Activity mode={mode}>
      <WishInvitation href="/towers/new" />
    </Activity>
  );
  const { rerender } = render(view('visible'));
  intersect(0.5);
  act(() => vi.advanceTimersByTime(5_000));
  expect(push).not.toHaveBeenCalled();
  intersect(1);
  act(() => vi.advanceTimersByTime(2_000));
  intersect(0.5);
  intersect(1);
  act(() => vi.advanceTimersByTime(2_000));
  expect(push).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(1_000));
  expect(push).toHaveBeenCalledTimes(1);

  // 소원 입력에 갔다가 뒤로 돌아온다. WebKit 은 화면이 숨겨질 때 크기 0 으로 한 번 더 알린다.
  intersect(0, 0);
  rerender(view('hidden'));
  rerender(view('visible'));
  intersect(1);
  act(() => vi.advanceTimersByTime(5_000));
  expect(push).toHaveBeenCalledTimes(1);
});
