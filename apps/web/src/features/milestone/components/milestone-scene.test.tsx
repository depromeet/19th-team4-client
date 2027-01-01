import type { StoneResponse } from '@moun/api/server';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { timeline } from '@/features/milestone/utils/milestone-motion';
import { MILESTONES } from '@/features/milestone/utils/milestones';

import { MilestoneScene } from './milestone-scene';

const stones = Array.from({ length: 8 }, (_, i): StoneResponse => ({
  id: i + 1,
  wishId: 1,
  type: i === 0 ? 'FOUNDATION' : 'MISSION',
  status: 'STACKED',
  element: 'WOOD',
  stoneDate: '2026-12-12',
}));
const line = timeline(stones.length);

function renderScene(props: Partial<Parameters<typeof MilestoneScene>[0]> = {}) {
  const handlers = { onClose: vi.fn(), onShare: vi.fn() };
  render(
    <MilestoneScene
      dayCount={8}
      milestone={MILESTONES[0]}
      wish="올해 안에 취뽀하기"
      stones={stones}
      {...handlers}
      {...props}
    />,
  );
  return handlers;
}

const number = () => screen.getByRole('heading').children[1]!;
const shareSlot = () => screen.getByRole('button', { name: '공유하기' }).parentElement!;
const towerStones = () =>
  [...document.querySelectorAll<HTMLElement>('[style*="z-index"]')].filter((node) =>
    node.querySelector('img'),
  );

/** t 초만큼 재생한다. (이미지를 기다리는 한 번을 먼저 넘긴다) */
async function playFor(seconds: number) {
  await act(() => vi.advanceTimersByTimeAsync(seconds * 1000));
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

it('처음에는 돌이 없고 0cm 이며, 닫기와 공유하기는 보이지도 눌리지도 않는다', () => {
  renderScene();
  expect(number()).toHaveTextContent('0cm');
  expect(towerStones().every((node) => node.style.visibility === 'hidden')).toBe(true);
  expect(shareSlot()).toHaveStyle({ opacity: '0', pointerEvents: 'none' });
});

it('돌이 하나씩 닿으며 숫자가 올라가고, 마지막 돌에서 기준값이 된 뒤 문구와 버튼이 나온다', async () => {
  renderScene();
  await playFor(line.land[3]! + 0.2);
  // 4개가 닿았고 다음 돌들이 떨어지는 중이다. 마지막 돌은 아직 없다.
  const visible = towerStones().map((node) => node.style.visibility !== 'hidden');
  expect(visible.slice(0, 4)).toEqual([true, true, true, true]);
  expect(visible.at(-1)).toBe(false);
  expect(number().textContent).toMatch(/^1\d?cm$/);
  expect(number()).not.toHaveTextContent('20cm');

  await playFor(line.hit - line.land[3]! - 0.2 + 0.05);
  expect(number()).toHaveTextContent('20cm');

  await playFor(line.end - line.hit);
  expect(shareSlot()).toHaveStyle({ opacity: '1' });
  expect(shareSlot().style.pointerEvents).toBe('');
});

it('재생 중에 화면을 누르면 마지막 장면으로 건너뛴다', async () => {
  const { onClose } = renderScene();
  await playFor(1);
  fireEvent.click(screen.getByRole('dialog'));
  await playFor(0.05);
  expect(number()).toHaveTextContent('20cm');
  expect(towerStones().filter((node) => node.style.visibility !== 'hidden').length).toBeGreaterThan(
    0,
  );

  // 재생 중 Escape 도 건너뛰기, 다 나온 뒤에는 닫기
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(onClose).toHaveBeenCalledOnce();
});

it('재생 중 Escape 는 닫지 않고 건너뛴다', async () => {
  const { onClose } = renderScene();
  await playFor(0.5);
  fireEvent.keyDown(window, { key: 'Escape' });
  await playFor(0.05);
  expect(onClose).not.toHaveBeenCalled();
  expect(number()).toHaveTextContent('20cm');
});

it('움직이지 않으면(동작 줄이기) 처음부터 마지막 장면이다', () => {
  renderScene({ play: false });
  expect(number()).toHaveTextContent('20cm');
  expect(shareSlot()).toHaveStyle({ opacity: '1' });
});
