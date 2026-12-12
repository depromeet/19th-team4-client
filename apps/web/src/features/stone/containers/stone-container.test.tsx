import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { clearFlowDraft, updateFlowDraft } from '@/shared/stores/flow-draft';

import { StoneContainer } from './stone-container';

const replace = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/features/stone/containers/stone-screen', () => ({
  StoneScreen: ({
    home,
    stackStone,
    previewName,
    missionElement,
  }: {
    missionElement?: string;
    previewName?: string;
    home?: { wish: { content: string }; stackedStones: unknown[] };
    stackStone?: (id: number) => Promise<void>;
  }) => (
    <div>
      <span>{home?.wish.content ?? '돌 화면 미리보기'}</span>
      {previewName && <span>{previewName}님</span>}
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

function renderContainer(page: 'home' | 'foundation' | 'stacking' = 'home') {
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
  clearFlowDraft();
  sessionStorage.clear();
  vi.unstubAllGlobals();
});

it('홈을 조회하고 받은 돌을 쌓은 뒤 홈 목록을 갱신한다', async () => {
  sessionStorage.setItem(
    'auth-tokens',
    JSON.stringify({ accessToken: 'login-token', refreshToken: 'refresh' }),
  );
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
        ([, init]) => new Headers(init?.headers).get('Authorization') === 'Bearer login-token',
      ),
  ).toBe(true);
});

it('인증 없이 401 응답을 받으면 가짜 돌탑 대신 로그인을 안내한다', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue(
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
  sessionStorage.setItem('auth-tokens', JSON.stringify({ accessToken: 'expired' }));
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(Response.json({ code: 'INVALID_ACCESS_TOKEN' }, { status: 401 })),
  );
  renderContainer();
  expect(await screen.findByText('로그인이 만료됐어요')).toBeInTheDocument();
  expect(screen.queryByText('돌 화면 미리보기')).not.toBeInTheDocument();
});

it('주춧돌 진입 시 사주를 가져온 뒤 소원을 만들고 홈을 조회한다', async () => {
  sessionStorage.setItem('auth-tokens', JSON.stringify({ accessToken: 'login-token' }));
  const requestKey = '3f2b6a1e-8c4d-4b7a-9e2f-1a2b3c4d5e6f';
  updateFlowDraft({
    requestKey: requestKey,
    wish: { requestKey: requestKey, content: '소원', source: 'suggestion' },
  });
  const calls: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      const path = new URL(url, 'https://example.test').pathname;
      calls.push(path);
      if (path === '/me/onboarding')
        return Response.json({
          status: 200,
          data: { hasSajuProfile: false, hasActiveWish: false },
        });
      if (path === '/me/saju') {
        expect(JSON.parse(String(init?.body))).toEqual({ requestKey });
        return Response.json({ status: 200, data: {} });
      }
      if (path === '/wishes') {
        expect(JSON.parse(String(init?.body))).toEqual({ content: '소원' });
        return Response.json({ status: 200, data: {} });
      }
      if (path === '/fortunes/today') return Response.json({ status: 200, data: {} });
      return Response.json({ status: 200, data: home });
    }),
  );
  renderContainer('foundation');
  expect(await screen.findByText('소원')).toBeInTheDocument();
  expect(calls.indexOf('/me/onboarding')).toBeLessThan(calls.indexOf('/me/saju'));
  expect(calls.indexOf('/me/saju')).toBeLessThan(calls.indexOf('/wishes'));
  expect(calls.indexOf('/wishes')).toBeLessThan(calls.indexOf('/home'));
});

it('사주 가져오기가 실패하면 소원을 만들거나 홈을 조회하지 않는다', async () => {
  sessionStorage.setItem('auth-tokens', JSON.stringify({ accessToken: 'login-token' }));
  updateFlowDraft({
    requestKey: '3f2b6a1e-8c4d-4b7a-9e2f-1a2b3c4d5e6f',
    wish: { requestKey: '3f2b6a1e-8c4d-4b7a-9e2f-1a2b3c4d5e6f', content: '소원', source: 'custom' },
  });
  const fetchMock = vi.fn(async (url: string) =>
    url.endsWith('/me/onboarding')
      ? Response.json({ status: 200, data: { hasSajuProfile: false, hasActiveWish: false } })
      : Response.json({ code: 'ERROR' }, { status: 500 }),
  );
  vi.stubGlobal('fetch', fetchMock);
  renderContainer('foundation');
  expect(await screen.findByText('주춧돌을 만들지 못했어요')).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(String(fetchMock.mock.calls[1]?.[0])).toContain('/me/saju');
});

it('기존 사주와 활성 소원이 있으면 다시 연결하거나 생성하지 않는다', async () => {
  sessionStorage.setItem('auth-tokens', JSON.stringify({ accessToken: 'login-token' }));
  updateFlowDraft({
    requestKey: '3f2b6a1e-8c4d-4b7a-9e2f-1a2b3c4d5e6f',
    wish: {
      requestKey: '3f2b6a1e-8c4d-4b7a-9e2f-1a2b3c4d5e6f',
      content: '새 소원',
      source: 'custom',
    },
  });
  const calls: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const path = new URL(url, 'https://example.test').pathname;
      calls.push(path);
      if (path === '/me/onboarding')
        return Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: true } });
      if (path === '/fortunes/today') return Response.json({ status: 200, data: {} });
      return Response.json({ status: 200, data: home });
    }),
  );
  renderContainer('foundation');
  expect(await screen.findByText('소원')).toBeInTheDocument();
  expect(calls).toContain('/me/onboarding');
  expect(calls).not.toContain('/me/saju');
  expect(calls).not.toContain('/wishes');
});

it('다른 분석에서 선택한 소원은 주춧돌에 사용하지 않는다', async () => {
  sessionStorage.setItem('auth-tokens', JSON.stringify({ accessToken: 'login-token' }));
  updateFlowDraft({
    requestKey: 'current-key',
    wish: { requestKey: 'other-key', content: '이전 소원', source: 'custom' },
  });
  const fetchMock = vi.fn(async (_url: string) =>
    Response.json({ status: 200, data: { hasSajuProfile: false, hasActiveWish: false } }),
  );
  vi.stubGlobal('fetch', fetchMock);
  renderContainer('foundation');
  expect(
    await screen.findByText('이 사주 분석에서 선택한 소원을 찾지 못했어요.'),
  ).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/me/onboarding');
});

it('홈에 쌓지 않은 미션돌이 있으면 별도 쌓기 화면으로 복귀한다', async () => {
  sessionStorage.setItem('auth-tokens', JSON.stringify({ accessToken: 'login-token' }));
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
});

it('주춧돌 조회가 성공해도 온보딩에서 입력한 이름을 화면에 전달한다', async () => {
  sessionStorage.setItem('auth-tokens', JSON.stringify({ accessToken: 'login-token' }));
  updateFlowDraft({
    profile: {
      name: '민지',
      gender: 'FEMALE',
      birthDate: '2001-01-18',
      birthTime: '21:05',
      calendarType: 'SOLAR',
    },
  });
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url.endsWith('/me/onboarding'))
        return Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: true } });
      if (url.endsWith('/fortunes/today')) return Response.json({ status: 200, data: {} });
      return Response.json({ status: 200, data: home });
    }),
  );
  renderContainer('foundation');
  expect(await screen.findByText('민지님')).toBeInTheDocument();
});

it('홈의 미션과 ID가 같은 오늘의 미션 속성을 카드에 전달한다', async () => {
  sessionStorage.setItem('auth-tokens', JSON.stringify({ accessToken: 'login-token' }));
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url.endsWith('/daily-missions/today'))
        return Response.json({ status: 200, data: { id: 5, element: 'FIRE' } });
      if (url.endsWith('/fortunes/today')) return Response.json({ status: 200, data: {} });
      return Response.json({ status: 200, data: { ...home, receivedStones: [] } });
    }),
  );
  renderContainer();
  expect(await screen.findByText('미션 속성 FIRE')).toBeInTheDocument();
});

it('홈과 다른 미션의 응답은 배지에 사용하지 않는다', async () => {
  sessionStorage.setItem('auth-tokens', JSON.stringify({ accessToken: 'login-token' }));
  let resolveMission!: (value: Response) => void;
  const missionResponse = new Promise<Response>((resolve) => {
    resolveMission = resolve;
  });
  const fetchMock = vi.fn(async (url: string) => {
    if (url.endsWith('/daily-missions/today')) return missionResponse;
    if (url.endsWith('/fortunes/today')) return Response.json({ status: 200, data: {} });
    return Response.json({ status: 200, data: { ...home, receivedStones: [] } });
  });
  vi.stubGlobal('fetch', fetchMock);
  const { client } = renderContainer();
  await waitFor(() =>
    expect(fetchMock.mock.calls.some(([url]) => url.endsWith('/daily-missions/today'))).toBe(true),
  );
  resolveMission(Response.json({ status: 200, data: { id: 99, element: 'FIRE' } }));
  await waitFor(() =>
    expect(client.getQueryState(['/daily-missions/today'])?.status).toBe('success'),
  );
  expect(screen.queryByText('미션 속성 FIRE')).not.toBeInTheDocument();
});
