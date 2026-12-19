import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { clearFlowDraft, updateFlowDraft } from '@/shared/stores/flow-draft';

import { FoundationContainer } from './foundation-container';

const replace = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace }),
}));

const requestKey = '3f2b6a1e-8c4d-4b7a-9e2f-1a2b3c4d5e6f';
const foundation = {
  id: 1,
  wishId: 1,
  type: 'FOUNDATION',
  status: 'RECEIVED',
  element: 'FIRE',
  stoneDate: '2026-12-12',
};
const wishCreation = {
  wish: { id: 1, memberId: 1, content: '소원', startedOn: '2026-12-12', element: 'FIRE' },
  foundationStone: foundation,
};

function renderContainer() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <FoundationContainer />
    </QueryClientProvider>,
  );
}

type Handler = (path: string, init?: RequestInit) => Response | Promise<Response> | undefined;

function stubApi(handler: Handler) {
  const calls: string[] = [];
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    const path = new URL(url, 'https://example.test').pathname;
    calls.push(`${init?.method ?? 'GET'} ${path}`);
    return (await handler(path, init)) ?? Response.json({ status: 200, data: {} });
  });
  vi.stubGlobal('fetch', fetchMock);
  return calls;
}

beforeEach(() => {
  sessionStorage.setItem('auth-tokens', JSON.stringify({ accessToken: 'login-token' }));
  updateFlowDraft({
    requestKey,
    wish: { requestKey, content: '소원', source: 'suggestion' },
  });
});

afterEach(() => {
  clearFlowDraft();
  sessionStorage.clear();
  replace.mockReset();
  vi.unstubAllGlobals();
});

it('사주를 가져와 소원을 만든 뒤 홈을 기다리지 않고 응답의 주춧돌을 보여준다', async () => {
  const calls = stubApi((path, init) => {
    if (path === '/me/onboarding')
      return Response.json({ status: 200, data: { hasSajuProfile: false, hasActiveWish: false } });
    if (path === '/me/saju') {
      expect(JSON.parse(String(init?.body))).toEqual({ requestKey });
      return Response.json({ status: 200, data: {} });
    }
    if (path === '/wishes') {
      expect(JSON.parse(String(init?.body))).toEqual({ content: '소원' });
      return Response.json({ status: 201, data: wishCreation });
    }
  });
  renderContainer();
  expect(await screen.findByText('火 · 불의 기운')).toBeInTheDocument();
  expect(calls.slice(0, 3)).toEqual(['GET /me/onboarding', 'POST /me/saju', 'POST /wishes']);
  expect(calls).not.toContain('GET /home');
  expect(calls).not.toContain('GET /fortunes/today');
});

it('로그인 콜백이 저장한 온보딩 상태를 쓰고 다시 조회하지 않는다', async () => {
  sessionStorage.setItem(
    'onboarding-status',
    JSON.stringify({ hasSajuProfile: true, hasActiveWish: false }),
  );
  const calls = stubApi((path) =>
    path === '/wishes' ? Response.json({ status: 201, data: wishCreation }) : undefined,
  );
  renderContainer();
  expect(await screen.findByText('火 · 불의 기운')).toBeInTheDocument();
  expect(calls).not.toContain('GET /me/onboarding');
  expect(sessionStorage.getItem('onboarding-status')).toBeNull();
});

it('주춧돌을 연달아 눌러도 한 번만 쌓고 홈으로 이동한다', async () => {
  let resolveStack!: (response: Response) => void;
  const stackResponse = new Promise<Response>((resolve) => {
    resolveStack = resolve;
  });
  const calls = stubApi((path) => {
    if (path === '/me/onboarding')
      return Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: false } });
    if (path === '/wishes') return Response.json({ status: 201, data: wishCreation });
    if (path === '/stones/1/stack') return stackResponse;
  });
  renderContainer();
  const button = await screen.findByRole('button', { name: '주춧돌 놓으러 가기' });
  fireEvent.click(button);
  fireEvent.click(button);
  resolveStack(Response.json({ status: 200, data: { ...foundation, status: 'STACKED' } }));
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/home'));
  expect(calls.filter((call) => call === 'POST /stones/1/stack')).toHaveLength(1);
});

it('쌓기 응답의 돌이 쌓이지 않았으면 홈으로 가지 않고 다시 놓을 수 있다', async () => {
  let stacked = false;
  stubApi((path) => {
    if (path === '/me/onboarding')
      return Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: false } });
    if (path === '/wishes') return Response.json({ status: 201, data: wishCreation });
    if (path === '/stones/1/stack') {
      const status = stacked ? 'STACKED' : 'RECEIVED';
      stacked = true;
      return Response.json({ status: 200, data: { ...foundation, status } });
    }
  });
  renderContainer();
  const button = await screen.findByRole('button', { name: '주춧돌 놓으러 가기' });
  fireEvent.click(button);
  expect(await screen.findByText('주춧돌을 놓지 못했어요. 다시 시도해주세요.')).toBeInTheDocument();
  expect(replace).not.toHaveBeenCalled();
  fireEvent.click(button);
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/home'));
});

it('이미 놓은 주춧돌이면 홈으로 보낸다', async () => {
  stubApi((path) => {
    if (path === '/me/onboarding')
      return Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: true } });
    if (path === '/wishes')
      return Response.json({
        status: 200,
        data: { ...wishCreation, foundationStone: { ...foundation, status: 'STACKED' } },
      });
  });
  renderContainer();
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/home'));
  expect(screen.queryByText('소원이 돌에 새겨졌어요')).not.toBeInTheDocument();
});

it('활성 소원이 있고 이번에 고른 소원이 없으면 새로 만들지 않고 홈으로 보낸다', async () => {
  updateFlowDraft({ wish: undefined });
  const calls = stubApi((path) =>
    path === '/me/onboarding'
      ? Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: true } })
      : undefined,
  );
  renderContainer();
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/home'));
  expect(calls).not.toContain('POST /wishes');
  expect(calls).not.toContain('POST /me/saju');
});

it('이미 다른 소원을 빌고 있으면 새 소원이 새겨졌다고 하지 않고 알린 뒤 홈으로 보낸다', async () => {
  updateFlowDraft({ wish: { requestKey, content: '새 직장에서 인정받기', source: 'suggestion' } });
  stubApi((path) => {
    if (path === '/me/onboarding')
      return Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: true } });
    if (path === '/wishes')
      return Response.json(
        { code: 'WISH_ALREADY_EXISTS', message: '이미 빌고 있는 소원이 있습니다.' },
        { status: 409 },
      );
  });
  renderContainer();
  expect(await screen.findByText('이미 빌고 있는 소원이 있어요')).toBeInTheDocument();
  expect(screen.getByText(/새로 고른 소원은 저장하지 않았어요/)).toBeInTheDocument();
  expect(screen.queryByText('소원이 돌에 새겨졌어요')).not.toBeInTheDocument();
  expect(replace).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: '내 돌탑 보기' }));
  expect(replace).toHaveBeenCalledWith('/home');
});

it('사주 가져오기가 실패하면 소원을 만들지 않는다', async () => {
  const calls = stubApi((path) =>
    path === '/me/onboarding'
      ? Response.json({ status: 200, data: { hasSajuProfile: false, hasActiveWish: false } })
      : Response.json({ code: 'ERROR' }, { status: 500 }),
  );
  renderContainer();
  expect(await screen.findByText('주춧돌을 만들지 못했어요')).toBeInTheDocument();
  expect(calls).toEqual(['GET /me/onboarding', 'POST /me/saju']);
});

it('다른 분석에서 선택한 소원은 주춧돌에 사용하지 않는다', async () => {
  updateFlowDraft({ wish: { requestKey: 'other-key', content: '이전 소원', source: 'custom' } });
  const calls = stubApi(() =>
    Response.json({ status: 200, data: { hasSajuProfile: false, hasActiveWish: false } }),
  );
  renderContainer();
  expect(
    await screen.findByText('이 사주 분석에서 선택한 소원을 찾지 못했어요.'),
  ).toBeInTheDocument();
  expect(calls).toEqual(['GET /me/onboarding']);
});

it('온보딩에서 입력한 이름과 알 수 없는 속성을 임의의 오행 없이 보여준다', async () => {
  updateFlowDraft({
    profile: {
      name: '민지',
      gender: 'FEMALE',
      birthDate: '2001-01-18',
      birthTime: '21:05',
      calendarType: 'SOLAR',
    },
  });
  stubApi((path) => {
    if (path === '/me/onboarding')
      return Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: false } });
    if (path === '/wishes')
      return Response.json({
        status: 201,
        data: { ...wishCreation, foundationStone: { ...foundation, element: 'UNKNOWN' } },
      });
  });
  renderContainer();
  expect(await screen.findByText('민지님에게 필요한 기운을 담았어요')).toBeInTheDocument();
  expect(screen.getByText('주춧돌에 기운을 담았어요')).toBeInTheDocument();
  expect(screen.queryByText('木 · 새싹의 기운')).not.toBeInTheDocument();
});

it('로그인 토큰이 없으면 주춧돌을 만들지 않고 로그인을 안내한다', async () => {
  sessionStorage.removeItem('auth-tokens');
  const calls = stubApi(() => undefined);
  renderContainer();
  expect(await screen.findByText('로그인이 필요해요')).toBeInTheDocument();
  expect(calls).toEqual([]);
});
