import { getGetHomeQueryKey } from '@moun/api/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { afterEach, expect, it, vi } from 'vitest';

import { MissionContainer } from './mission-container';

const replace = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace }),
}));

const mission = {
  id: 5,
  missionDate: '2026-12-12',
  status: 'ASSIGNED',
  drawNo: 1,
  remainingRedraws: 1,
  mission: { name: '책상에 초록 물건 두기', element: 'WOOD', description: '설명' },
  sajuReason: { text: '사주', source: 'WRITTEN' },
  wishReason: { text: null, source: null, status: 'NONE' },
};
const redrawn = {
  ...mission,
  id: 6,
  drawNo: 2,
  mission: { ...mission.mission, name: '빨간 펜으로 적기', element: 'FIRE' },
};
const home = {
  wish: { id: 1, content: '소원', startedOn: '2026-12-12', dayCount: 1 },
  stackedStones: [],
  receivedStones: [],
  stackedStoneCount: 0,
  dailyMission: {
    id: 5,
    name: mission.mission.name,
    missionDate: '2026-12-12',
    status: 'ASSIGNED',
  },
};

async function renderMission(id: string, client: QueryClient) {
  // use(params) 와 Suspense 쿼리가 풀릴 때까지 기다린다.
  await act(async () =>
    render(
      <QueryClientProvider client={client}>
        <Suspense fallback={null}>
          <MissionContainer params={Promise.resolve({ id })} />
        </Suspense>
      </QueryClientProvider>,
    ),
  );
}

function newClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: 30_000 }, mutations: { retry: false } },
  });
}

afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
  replace.mockReset();
  vi.unstubAllGlobals();
});

it('첫 안내는 4초 후 닫히고 다시 들어오면 뜨지 않는다', async () => {
  vi.useFakeTimers();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ status: 200, data: mission })),
  );
  await renderMission('5', newClient());
  act(() => vi.advanceTimersToNextFrame());
  const guide = screen.getByRole('dialog', { name: /하루 한 번/ });
  act(() => vi.advanceTimersByTime(3999));
  expect(guide).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(1));
  expect(guide).not.toBeInTheDocument();

  cleanup();
  await renderMission('5', newClient());
  act(() => vi.advanceTimersToNextFrame());
  expect(screen.getByRole('button', { name: '미션 다시 뽑기' })).toBeEnabled();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it.each([{ status: 'COMPLETED' }, { remainingRedraws: 0 }])(
  '다시 뽑을 수 없을 때는 첫 안내를 띄우지 않는다 (%o)',
  async (state) => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ status: 200, data: { ...mission, ...state } })),
    );
    await renderMission('5', newClient());
    act(() => vi.advanceTimersToNextFrame());
    expect(screen.getByRole('heading', { name: mission.mission.name })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  },
);

it('다시 뽑으면 홈 캐시의 개운법도 새 미션으로 바꾼다', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      Response.json({ status: 200, data: url.endsWith('/redraw') ? redrawn : mission }),
    ),
  );
  const client = newClient();
  localStorage.setItem('moun:mission:redraw-guide-seen', '1');
  client.setQueryData(getGetHomeQueryKey(), { status: 200, data: home });
  await renderMission('5', client);
  fireEvent.click(await screen.findByRole('button', { name: '미션 다시 뽑기' }));
  fireEvent.click(await screen.findByRole('button', { name: '다시 뽑기' }));
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/missions/6'));
  expect(client.getQueryData(getGetHomeQueryKey())).toMatchObject({
    data: {
      dailyMission: { id: 6, name: '빨간 펜으로 적기', element: 'FIRE', status: 'ASSIGNED' },
    },
  });
});

it('지난 미션 주소로 들어오면 오류 대신 오늘의 미션으로 바꾼다', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ status: 200, data: redrawn })),
  );
  await renderMission('5', newClient());
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/missions/6'));
  expect(screen.queryByText('미션을 찾을 수 없어요.')).not.toBeInTheDocument();
});

it('다시 뽑기를 다 쓴 뒤 누르면 확인 대신 Toast 로 알린다', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ status: 200, data: { ...mission, remainingRedraws: 0 } })),
  );
  await renderMission('5', newClient());
  fireEvent.click(await screen.findByRole('button', { name: '미션 다시 뽑기' }));
  expect(screen.getByRole('status')).toHaveTextContent('다시 뽑기는 내일 오전 9시에 다시 생겨요');
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
});

it.each([
  { status: 'READY', text: '소원 설명', source: 'WRITTEN', shown: true },
  { status: 'PREPARING', text: null, source: null, shown: false },
  { status: 'NONE', text: null, source: null, shown: false },
  { status: 'FAILED', text: null, source: null, shown: false },
])(
  '소원 설명이 $status 여도 사주 설명과 실천 버튼을 보여준다',
  async ({ shown, ...wishReason }) => {
    localStorage.setItem('moun:mission:redraw-guide-seen', '1');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ status: 200, data: { ...mission, wishReason } })),
    );
    await renderMission('5', newClient());
    expect(await screen.findByText('사주')).toBeInTheDocument();
    expect(screen.queryByText('소원과의 연결') !== null).toBe(shown);
    expect(screen.getByRole('button', { name: '실천했어요' })).toBeEnabled();
  },
);
