import { act, fireEvent, render, screen } from '@testing-library/react';
import type * as MotionReact from 'motion/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { towerHeightMm } from '@/shared/utils/tower-height';

import { MILESTONE_DELAY_MS, MilestoneContainer } from './milestone-container';

const search = vi.hoisted(() => ({ value: new URLSearchParams() }));
vi.mock('next/navigation', () => ({ useSearchParams: () => search.value }));

const home = vi.hoisted(() => ({ value: undefined as unknown }));
vi.mock('@moun/api/server', () => ({
  useGetHome: () => ({ data: home.value && { data: home.value } }),
}));

const motion = vi.hoisted(() => ({ reduced: true }));
vi.mock('motion/react', async (importOriginal) => ({
  ...(await importOriginal<typeof MotionReact>()),
  useReducedMotion: () => motion.reduced,
}));

const stonesOf = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    wishId: 1,
    type: i === 0 ? 'FOUNDATION' : 'MISSION',
    status: 'STACKED',
    element: 'WOOD',
    stoneDate: '2026-12-12',
  }));

/** 돌 count 개를 쌓은 홈 */
function setHome(count: number) {
  home.value = {
    wish: { id: 1, content: '올해 안에 취뽀하기', startedOn: '2026-12-12', dayCount: 8 },
    stackedStones: stonesOf(count),
    receivedStones: [],
    stackedStoneCount: count,
  };
}

/** 20cm 를 처음 넘는 돌 개수 */
const CROSS_20CM = Array.from({ length: 20 }, (_, i) => i + 1).find(
  (count) => towerHeightMm(stonesOf(count)) >= 200,
)!;

const scene = () => screen.queryByRole('dialog', { name: /8일째/ });

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  motion.reduced = true;
  localStorage.clear();
  search.value = new URLSearchParams();
  home.value = undefined;
});

it('쌓은 돌로 20cm 를 처음 넘으면 돌이 안착한 뒤 달성 화면을 띄운다', () => {
  motion.reduced = false;
  search.value = new URLSearchParams('stacked=1');
  setHome(CROSS_20CM);
  render(<MilestoneContainer />);

  act(() => vi.advanceTimersByTime(MILESTONE_DELAY_MS - 1));
  expect(scene()).toBeNull();
  act(() => vi.advanceTimersByTime(1));

  // 돌탑을 처음부터 다시 쌓는다.
  expect(scene()).toHaveTextContent('0cm');
  expect(scene()).toHaveTextContent('텀블러 높이만큼');
  expect(scene()).toHaveTextContent('올해 안에 취뽀하기');
  expect(scene()).toHaveFocus();
});

it('동작 줄이기에서는 바로 마지막 장면을 보여주고 본 것으로 남긴다', () => {
  search.value = new URLSearchParams('stacked=1');
  setHome(CROSS_20CM);
  const { unmount } = render(<MilestoneContainer />);
  act(() => vi.advanceTimersByTime(0));
  expect(scene()).toHaveTextContent('20cm');
  expect(screen.getByRole('button', { name: '닫기' }).parentElement).toHaveStyle({ opacity: '1' });

  unmount();
  render(<MilestoneContainer />);
  act(() => vi.runAllTimers());
  expect(scene()).toBeNull();
});

it('단계를 넘지 않았거나 이미 넘은 뒤에 쌓으면 띄우지 않는다', () => {
  search.value = new URLSearchParams('stacked=1');
  setHome(CROSS_20CM - 1);
  const { rerender } = render(<MilestoneContainer />);
  act(() => vi.runAllTimers());
  expect(scene()).toBeNull();

  setHome(CROSS_20CM + 1);
  rerender(<MilestoneContainer />);
  act(() => vi.runAllTimers());
  expect(scene()).toBeNull();
});

it('닫으면 홈으로 돌아가고, 같은 단계는 다시 띄우지 않는다', () => {
  search.value = new URLSearchParams('stacked=1');
  setHome(CROSS_20CM);
  const { unmount } = render(<MilestoneContainer />);
  act(() => vi.runAllTimers());

  fireEvent.click(screen.getByRole('button', { name: '닫기' }));
  expect(scene()).toBeNull();
  act(() => vi.runAllTimers());
  expect(scene()).toBeNull();

  // 같은 주소로 다시 열어도(새로고침) 이미 본 단계다.
  unmount();
  render(<MilestoneContainer />);
  act(() => vi.runAllTimers());
  expect(scene()).toBeNull();
});

it('Escape 로도 닫는다', () => {
  search.value = new URLSearchParams('stacked=1');
  setHome(CROSS_20CM);
  render(<MilestoneContainer />);
  act(() => vi.runAllTimers());

  fireEvent.keyDown(window, { key: 'Escape' });
  expect(scene()).toBeNull();
});

it('공유하기를 누르면 공유 시트가 열리고, 시트를 닫으면 달성 화면으로 돌아온다', async () => {
  search.value = new URLSearchParams('stacked=1');
  setHome(CROSS_20CM);
  render(<MilestoneContainer />);
  act(() => vi.advanceTimersByTime(0));

  fireEvent.click(screen.getByRole('button', { name: '공유하기' }));
  await act(() => vi.advanceTimersByTimeAsync(100));
  const sheet = screen.getByRole('dialog', { name: '간절함을 공유해볼까요?' });
  // 이 화면에서 연 카드는 실제 합이 아니라 단계 기준값이다.
  expect(sheet).toHaveTextContent('8일째');
  expect(sheet).toHaveTextContent('20cm');

  // Escape 는 시트만 닫는다.
  fireEvent.keyDown(window, { key: 'Escape' });
  await act(() => vi.advanceTimersByTimeAsync(100));
  expect(screen.queryByRole('dialog', { name: '간절함을 공유해볼까요?' })).toBeNull();
  expect(scene()).toHaveTextContent('20cm');
});
