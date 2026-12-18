import type { HomeResponse } from '@moun/api/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { MobileShell } from '@/shared/components/layout/mobile-shell';

import { StoneScreen } from './stone-screen';

const home: HomeResponse = {
  wish: { id: 1, content: '올해 안에 취업하기', startedOn: '2026-12-01', dayCount: 12 },
  stackedStones: Array.from({ length: 6 }, (_, index) => ({
    id: index + 41,
    wishId: 1,
    type: index === 0 ? 'FOUNDATION' : 'MISSION',
    status: 'STACKED',
    element: 'WOOD',
    stoneDate: '2026-12-07',
  })),
  stackedStoneCount: 6,
  receivedStones: [],
  dailyMission: { id: 99, name: '오늘의 개운법', missionDate: '2026-12-12', status: 'COMPLETED' },
};

afterEach(() => vi.unstubAllGlobals());

async function renderTower(data = home) {
  await render(
    <QueryClientProvider client={new QueryClient()}>
      <MobileShell>
        <StoneScreen page="home" home={data} fortune="오늘의 운세" />
      </MobileShell>
    </QueryClientProvider>,
  );
}

const stone = (index: number) => page.getByRole('button', { name: `${index}번째 돌 기록` });
const graphic = (index: number) => page.getByRole('img', { name: `${index}번째 돌`, exact: true });
const bubble = page.getByRole('region', { name: '돌 기록' });

function towerRects() {
  return home.stackedStones.map((_, i) =>
    graphic(i + 1)
      .element()
      .getBoundingClientRect(),
  );
}

it('선택한 돌의 기록만 조회하고 다른 돌로 바꾸면 해당 날짜와 개운법을 보여준다', async () => {
  const fetchStone = vi.fn(async (url: string) => {
    if (url.endsWith('/stones/42'))
      return Response.json({
        status: 200,
        data: {
          date: '2026-12-07',
          name: '초록 물건 두기',
          record: '책상에 화분을 놓았다.',
        },
      });
    if (url.endsWith('/stones/46'))
      return Response.json({
        status: 200,
        data: {
          date: '2026-12-11',
          name: '일찍 일어나기',
          record: null,
        },
      });
    throw Error('다른 돌을 조회했습니다');
  });
  vi.stubGlobal('fetch', fetchStone);
  await renderTower();
  expect(fetchStone).not.toHaveBeenCalled();

  await stone(2).click();
  await expect.element(bubble.getByText('초록 물건 두기')).toBeVisible();
  expect(fetchStone).toHaveBeenCalledTimes(1);
  await expect.element(bubble.getByText('26년 12월 7일')).toBeVisible();
  await expect.element(bubble.getByText('책상에 화분을 놓았다.')).toBeVisible();
  await expect.poll(() => bubble.element().getBoundingClientRect().height).toBeCloseTo(436, 0);

  await userEvent.keyboard('{Escape}');
  await expect.element(bubble).not.toBeInTheDocument();

  await stone(6).click();
  await expect.element(bubble.getByText('일찍 일어나기')).toBeVisible();
  await expect.element(bubble.getByText('26년 12월 11일')).toBeVisible();
  await expect.element(bubble.getByText('책상에 화분을 놓았다.')).not.toBeInTheDocument();
  await expect.poll(() => bubble.element().getBoundingClientRect().height).toBeCloseTo(155, 0);

  await page.getByRole('button', { name: '돌 기록 닫기' }).click({ position: { x: 10, y: 400 } });
  await expect.element(bubble).not.toBeInTheDocument();
});

async function openPendingRecord() {
  const pending = Promise.withResolvers<Response>();
  const fetchStone = vi.fn(async (url: string) => {
    if (url.endsWith('/stones/42')) return pending.promise;
    if (url.endsWith('/stones/46'))
      return Response.json({
        data: { date: '2026-12-11', name: '산책하기', record: '공원을 걸었다.' },
      });
    throw Error('다른 돌을 조회했습니다');
  });
  vi.stubGlobal('fetch', fetchStone);
  await renderTower();
  await stone(2).click();
  await expect.element(bubble.getByRole('status')).toBeInTheDocument();
  expect(fetchStone).toHaveBeenCalledTimes(1);

  // 요청을 취소해도 응답이 뒤늦게 도착하는 경우를 재현한다.
  return async function resolveFirstRecord() {
    const response = Response.json({
      data: { date: '2026-12-07', name: '화분 돌보기', record: '화분에 물을 줬다.' },
    });
    pending.resolve(response);
    await expect.poll(() => response.bodyUsed).toBe(true);
    await new Promise(requestAnimationFrame);
  };
}

it('다른 돌을 연 뒤 이전 응답이 늦게 도착해도 현재 돌의 기록을 유지한다', async () => {
  const resolveFirstRecord = await openPendingRecord();
  await userEvent.keyboard('{Escape}');
  await stone(6).click();
  await expect.element(bubble.getByText('공원을 걸었다.')).toBeVisible();

  await resolveFirstRecord();
  await expect.element(stone(6)).toHaveAttribute('aria-expanded', 'true');
  await expect.element(bubble.getByText('공원을 걸었다.')).toBeVisible();
  await expect.element(page.getByText('화분에 물을 줬다.')).not.toBeInTheDocument();
});

it('조회 중 말풍선을 닫으면 늦게 도착한 응답이 말풍선을 다시 열지 않는다', async () => {
  const resolveFirstRecord = await openPendingRecord();
  await userEvent.keyboard('{Escape}');
  await expect.element(bubble).not.toBeInTheDocument();

  await resolveFirstRecord();
  await expect.element(stone(2)).toHaveAttribute('aria-expanded', 'false');
  await expect.element(bubble).not.toBeInTheDocument();
});

it('주춧돌에는 기록 버튼이 없고 눌러도 상세 조회나 이동이 일어나지 않는다', async () => {
  const fetchStone = vi.fn();
  vi.stubGlobal('fetch', fetchStone);
  await renderTower();
  const before = towerRects();
  await expect.element(stone(1)).not.toBeInTheDocument();
  await graphic(1).click();
  await expect.element(bubble).not.toBeInTheDocument();
  expect(fetchStone).not.toHaveBeenCalled();
  expect(towerRects().map((rect) => rect.top)).toEqual(before.map((rect) => rect.top));
});

it('미션돌 기록 조회에 실패하면 재시도할 수 있다', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(Response.json({ message: '실패' }, { status: 500 }))
      .mockResolvedValueOnce(
        Response.json({ status: 200, data: { date: '2026-12-01', name: '산책하기' } }),
      ),
  );
  await renderTower();
  await stone(2).click();
  await expect.element(bubble.getByRole('alert')).toBeVisible();
  await bubble.getByRole('button', { name: '다시 시도' }).click();
  await expect.element(bubble.getByText('산책하기')).toBeVisible();
  await userEvent.keyboard('{Escape}');
  await expect.element(bubble).not.toBeInTheDocument();
});
