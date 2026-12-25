import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { clearFlowDraft } from '@/shared/stores/flow-draft';

import { StoneContainer } from './stone-container';

const push = vi.hoisted(() => vi.fn());
const replace = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/features/stone/containers/stone-screen', () => ({
  StoneScreen: ({
    home,
    stackStone,
    missionElement,
  }: {
    missionElement?: string;
    home?: { wish: { content: string }; stackedStones: unknown[] };
    stackStone?: (id: number) => Promise<void>;
  }) => (
    <div>
      <span>{home?.wish.content ?? '돌 화면 미리보기'}</span>
      {missionElement && <span>미션 속성 {missionElement}</span>}
      <span>쌓인 돌 {home?.stackedStones.length}개</span>
      <button onClick={() => void stackStone?.(2).catch(() => {})}>돌 쌓기</button>
    </div>
  ),
}));

const foundation = {
  id: 1,
  wishId: 1,
  type: 'FOUNDATION',
  status: 'STACKED',
  element: 'WOOD',
  stoneDate: '2026-12-12',
};
const received = {
  id: 2,
  wishId: 1,
  type: 'MISSION',
  status: 'RECEIVED',
  element: 'WOOD',
  stoneDate: '2026-12-12',
};
const home = {
  wish: { id: 1, content: '소원', startedOn: '2026-12-12', dayCount: 1 },
  stackedStones: [foundation],
  receivedStones: [received],
  stackedStoneCount: 1,
  dailyMission: { id: 5, name: '미션', missionDate: '2026-12-12', status: 'COMPLETED' },
};

function renderContainer(page: 'home' | 'stacking' = 'home') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return {
    ...render(
      <QueryClientProvider client={client}>
        <StoneContainer page={page} />
      </QueryClientProvider>,
    ),
    client,
  };
}

afterEach(() => {
  replace.mockClear();
  push.mockClear();
  clearFlowDraft();
  sessionStorage.clear();
  vi.unstubAllGlobals();
});

it('홈을 조회하고 받은 돌을 쌓은 뒤 홈 목록을 갱신한다', async () => {
  let stacked = false;
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (url.endsWith('/stones/2/stack') && init?.method === 'POST') {
      stacked = true;
      return Response.json({ status: 200, data: { ...received, status: 'STACKED' } });
    }
    if (url.endsWith('/fortunes/today'))
      return Response.json({ status: 200, data: { headline: '오늘' } });
    return Response.json({
      status: 200,
      data: stacked
        ? {
            ...home,
            stackedStones: [foundation, { ...received, status: 'STACKED' }],
            receivedStones: [],
            stackedStoneCount: 2,
          }
        : home,
    });
  });
  vi.stubGlobal('fetch', fetchMock);
  renderContainer('stacking');
  expect(await screen.findByText('소원')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '돌 쌓기' }));
  await waitFor(() => expect(screen.getByText('쌓인 돌 2개')).toBeInTheDocument());
  expect(fetchMock.mock.calls.some(([url]) => url.endsWith('/stones/2/stack'))).toBe(true);
  expect(
    fetchMock.mock.calls
      .filter(([url]) => url.endsWith('/home') || url.endsWith('/stones/2/stack'))
      .every(
        ([url, init]) =>
          url.startsWith('/api/') &&
          init?.credentials === 'same-origin' &&
          !new Headers(init?.headers).has('Authorization'),
      ),
  ).toBe(true);
});

it('인증 없이 401 응답을 받으면 가짜 돌탑 대신 로그인을 안내한다', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json(
        { code: 'MISSING_ACCESS_TOKEN', message: '인증이 필요합니다.' },
        { status: 401 },
      ),
    ),
  );
  renderContainer();
  expect(await screen.findByText('로그인이 필요해요')).toBeInTheDocument();
  expect(screen.queryByText('돌 화면 미리보기')).not.toBeInTheDocument();
});

it('돌 쌓기 요청이 실패하면 기존 돌탑을 유지한다', async () => {
  const fetchMock = vi.fn(async (url: string) => {
    if (url.endsWith('/stones/2/stack'))
      return Response.json({ code: 'SERVER_ERROR', message: '실패' }, { status: 500 });
    if (url.endsWith('/fortunes/today'))
      return Response.json({ status: 200, data: { headline: '오늘' } });
    return Response.json({ status: 200, data: home });
  });
  vi.stubGlobal('fetch', fetchMock);
  renderContainer('stacking');
  expect(await screen.findByText('쌓인 돌 1개')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '돌 쌓기' }));
  await waitFor(() =>
    expect(fetchMock.mock.calls.some(([url]) => url.endsWith('/stones/2/stack'))).toBe(true),
  );
  expect(screen.getByText('쌓인 돌 1개')).toBeInTheDocument();
});

it('로그인 토큰이 거절되면 임시 돌 화면 대신 로그인 만료를 안내한다', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      Response.json(
        { code: url === '/api/auth/refresh' ? 'REFRESH_FAILED' : 'INVALID_ACCESS_TOKEN' },
        { status: 401 },
      ),
    ),
  );
  renderContainer();
  expect(await screen.findByText('로그인이 만료됐어요')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '로그인으로 이동' }));
  expect(push).toHaveBeenCalledWith('/');
  expect(screen.queryByText('돌 화면 미리보기')).not.toBeInTheDocument();
});

it('쌓기 화면으로 이동하는 동안 홈의 돌탑을 유지한다', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      url.endsWith('/fortunes/today')
        ? Response.json({ status: 200, data: {} })
        : Response.json({ status: 200, data: home }),
    ),
  );
  renderContainer();
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/towers/1/lift?stone=2'));
  expect(screen.getByText('쌓인 돌 1개')).toBeInTheDocument();
  expect(screen.getByText('소원')).toBeInTheDocument();
});

// 미션을 마치기 전에만 오늘의 미션을 조회한다.
const dailyMission = { ...home.dailyMission, status: 'ASSIGNED' };

it('홈의 미션과 ID가 같은 오늘의 미션 속성을 카드에 전달한다', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url.endsWith('/daily-missions/today'))
        return Response.json({ status: 200, data: { id: 5, mission: { element: 'FIRE' } } });
      if (url.endsWith('/fortunes/today')) return Response.json({ status: 200, data: {} });
      return Response.json({ status: 200, data: { ...home, receivedStones: [], dailyMission } });
    }),
  );
  renderContainer();
  expect(await screen.findByText('미션 속성 FIRE')).toBeInTheDocument();
});

it('홈과 다른 미션의 응답은 배지에 사용하지 않는다', async () => {
  let resolveMission!: (value: Response) => void;
  const missionResponse = new Promise<Response>((resolve) => {
    resolveMission = resolve;
  });
  const fetchMock = vi.fn(async (url: string) => {
    if (url.endsWith('/daily-missions/today')) return missionResponse;
    if (url.endsWith('/fortunes/today')) return Response.json({ status: 200, data: {} });
    return Response.json({ status: 200, data: { ...home, receivedStones: [], dailyMission } });
  });
  vi.stubGlobal('fetch', fetchMock);
  const { client } = renderContainer();
  await waitFor(() =>
    expect(fetchMock.mock.calls.some(([url]) => url.endsWith('/daily-missions/today'))).toBe(true),
  );
  resolveMission(Response.json({ status: 200, data: { id: 99, mission: { element: 'FIRE' } } }));
  await waitFor(() =>
    expect(client.getQueryState(['/daily-missions/today'])?.status).toBe('success'),
  );
  expect(screen.queryByText('미션 속성 FIRE')).not.toBeInTheDocument();
});

it('홈에서 활성 소원이 없을 때만 온보딩으로 이동한다', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      url.endsWith('/home')
        ? Response.json({ code: 'WISH_NOT_FOUND' }, { status: 404 })
        : Response.json({ data: {} }),
    ),
  );
  renderContainer();
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/onboarding'));
  expect(push).not.toHaveBeenCalled();
});

it.each([
  [500, 'INTERNAL_ERROR'],
  [404, 'MISSION_NOT_FOUND'],
] as const)('홈 조회 오류 %s %s는 온보딩으로 보내지 않는다', async (status, code) => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ code }, { status })),
  );
  const { client } = renderContainer();
  await waitFor(() => expect(client.getQueryState(['/home'])?.status).toBe('error'));
  expect(replace).not.toHaveBeenCalled();
});
