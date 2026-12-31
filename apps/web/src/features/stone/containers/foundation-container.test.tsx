import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { clearFlowDraft, readFlowDraft, updateFlowDraft } from '@/shared/stores/flow-draft';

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
  assetUrl: 'https://assets.example.com/foundation.webp',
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
      <FoundationContainer loginActions={<button>카카오로 시작하기</button>} />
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

const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
/** 소원 확인(4.2초)이 끝날 때까지 */
const passWish = () => advance(4_300);

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  updateFlowDraft({
    requestKey,
    wish: { requestKey, content: '소원', source: 'suggestion' },
  });
});

afterEach(() => {
  vi.useRealTimers();
  clearFlowDraft();
  sessionStorage.clear();
  replace.mockReset();
  vi.unstubAllGlobals();
});

it('사주를 가져와 소원을 만드는 동안 소원을 보여주고, 4.2초 뒤 응답의 주춧돌을 보여준다', async () => {
  const calls = stubApi((path, init) => {
    if (path === '/api/me/onboarding')
      return Response.json({ status: 200, data: { hasSajuProfile: false, hasActiveWish: false } });
    if (path === '/api/me/saju') {
      expect(JSON.parse(String(init?.body))).toEqual({ requestKey });
      return Response.json({ status: 200, data: {} });
    }
    if (path === '/api/wishes') {
      expect(JSON.parse(String(init?.body))).toEqual({ content: '소원' });
      return Response.json({ status: 201, data: wishCreation });
    }
  });
  renderContainer();
  expect(await screen.findByRole('heading', { name: '소원' })).toBeInTheDocument();
  await advance(4_000);
  expect(screen.queryByText('火 · 불의 기운')).not.toBeInTheDocument();
  await advance(300);
  expect(screen.getByText('火 · 불의 기운')).toBeInTheDocument();
  const image = screen.getByAltText('');
  expect(image).toHaveAttribute('src', foundation.assetUrl);
  fireEvent.error(image);
  expect(image).toHaveAttribute('src', '/images/stone/foundation.webp');
  expect(calls.slice(0, 3)).toEqual([
    'GET /api/me/onboarding',
    'POST /api/me/saju',
    'POST /api/wishes',
  ]);
  expect(calls).not.toContain('GET /api/fortunes/today');
});

it('이전 탭에 남은 온보딩 값 대신 현재 세션의 상태를 조회한다', async () => {
  sessionStorage.setItem(
    'onboarding-status',
    JSON.stringify({ hasSajuProfile: true, hasActiveWish: false }),
  );
  const calls = stubApi(() => Response.json({ code: 'MISSING_ACCESS_TOKEN' }, { status: 401 }));
  renderContainer();
  expect(await screen.findByText('로그인이 필요해요')).toBeInTheDocument();
  expect(calls).toEqual(['GET /api/me/onboarding']);
});

it('주춧돌을 3.5초 보여준 뒤, 돌을 놓는 요청이 끝나면 홈으로 이동한다', async () => {
  let resolveStack!: (response: Response) => void;
  const stackResponse = new Promise<Response>((resolve) => {
    resolveStack = resolve;
  });
  const calls = stubApi((path) => {
    if (path === '/api/me/onboarding')
      return Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: false } });
    if (path === '/api/wishes') return Response.json({ status: 201, data: wishCreation });
    if (path === '/api/stones/1/stack') return stackResponse;
  });
  renderContainer();
  await passWish();
  expect(screen.getByText('火 · 불의 기운')).toBeInTheDocument();
  await advance(5_000);
  expect(replace).not.toHaveBeenCalled();
  resolveStack(Response.json({ status: 200, data: { ...foundation, status: 'STACKED' } }));
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/home'));
  expect(calls.filter((call) => call === 'POST /api/stones/1/stack')).toHaveLength(1);
});

it('쌓기 응답의 돌이 쌓이지 않았으면 홈으로 가지 않고 다시 놓을 수 있다', async () => {
  let stacked = false;
  stubApi((path) => {
    if (path === '/api/me/onboarding')
      return Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: false } });
    if (path === '/api/wishes') return Response.json({ status: 201, data: wishCreation });
    if (path === '/api/stones/1/stack') {
      const status = stacked ? 'STACKED' : 'RECEIVED';
      stacked = true;
      return Response.json({ status: 200, data: { ...foundation, status } });
    }
  });
  renderContainer();
  await passWish();
  expect(await screen.findByText('주춧돌을 놓지 못했어요. 다시 시도해주세요.')).toBeInTheDocument();
  await advance(5_000);
  expect(replace).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/home'));
});

it('이미 놓은 주춧돌이면 홈으로 보낸다', async () => {
  stubApi((path) => {
    if (path === '/api/me/onboarding')
      return Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: true } });
    if (path === '/api/wishes')
      return Response.json({
        status: 200,
        data: { ...wishCreation, foundationStone: { ...foundation, status: 'STACKED' } },
      });
  });
  renderContainer();
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/home'));
  expect(screen.queryByText(/의 주춧돌$/)).not.toBeInTheDocument();
});

it('활성 소원이 있고 이번에 고른 소원이 없으면 새로 만들지 않고 홈으로 보낸다', async () => {
  updateFlowDraft({ wish: undefined });
  const calls = stubApi((path) =>
    path === '/api/me/onboarding'
      ? Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: true } })
      : undefined,
  );
  renderContainer();
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/home'));
  expect(calls).not.toContain('POST /api/wishes');
  expect(calls).not.toContain('POST /api/me/saju');
});

it('이미 다른 소원을 빌고 있으면 새 소원이 새겨졌다고 하지 않고 알린 뒤 홈으로 보낸다', async () => {
  updateFlowDraft({ wish: { requestKey, content: '새 직장에서 인정받기', source: 'suggestion' } });
  stubApi((path) => {
    if (path === '/api/me/onboarding')
      return Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: true } });
    if (path === '/api/wishes')
      return Response.json(
        { code: 'WISH_ALREADY_EXISTS', message: '이미 빌고 있는 소원이 있습니다.' },
        { status: 409 },
      );
  });
  renderContainer();
  expect(await screen.findByText('이미 빌고 있는 소원이 있어요')).toBeInTheDocument();
  expect(screen.getByText(/새로 고른 소원은 저장하지 않았어요/)).toBeInTheDocument();
  expect(screen.queryByText(/의 주춧돌$/)).not.toBeInTheDocument();
  expect(replace).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: '내 돌탑 보기' }));
  expect(replace).toHaveBeenCalledWith('/home');
});

it('사주 가져오기가 실패하면 소원을 만들지 않고, 쓴 소원을 남긴 채 소원 입력으로 돌려보내 알린다', async () => {
  const calls = stubApi((path) =>
    path === '/api/me/onboarding'
      ? Response.json({ status: 200, data: { hasSajuProfile: false, hasActiveWish: false } })
      : Response.json({ code: 'ERROR' }, { status: 500 }),
  );
  renderContainer();
  await waitFor(() => expect(replace).toHaveBeenCalledExactlyOnceWith('/towers/new?saveError=1'));
  expect(readFlowDraft().wish?.content).toBe('소원');
  expect(calls).toEqual(['GET /api/me/onboarding', 'POST /api/me/saju']);
});

it('다른 분석에서 선택한 소원은 주춧돌에 사용하지 않는다', async () => {
  updateFlowDraft({ wish: { requestKey: 'other-key', content: '이전 소원', source: 'custom' } });
  const calls = stubApi(() =>
    Response.json({ status: 200, data: { hasSajuProfile: false, hasActiveWish: false } }),
  );
  renderContainer();
  await waitFor(() => expect(replace).toHaveBeenCalledExactlyOnceWith('/towers/new'));
  expect(calls).toEqual(['GET /api/me/onboarding']);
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
    if (path === '/api/me/onboarding')
      return Response.json({ status: 200, data: { hasSajuProfile: true, hasActiveWish: false } });
    if (path === '/api/wishes')
      return Response.json({
        status: 201,
        data: { ...wishCreation, foundationStone: { ...foundation, element: 'UNKNOWN' } },
      });
  });
  renderContainer();
  await passWish();
  expect(screen.getByText('민지님의 주춧돌')).toBeInTheDocument();
  expect(screen.getByText('주춧돌에 기운을 담았어요')).toBeInTheDocument();
  expect(screen.queryByText('木 · 새싹의 기운')).not.toBeInTheDocument();
});

it('주춧돌을 만들다 인증이 만료되면 소원은 남기고 그 자리에서 다시 로그인하게 한다', async () => {
  const calls = stubApi(() => Response.json({ code: 'INVALID_ACCESS_TOKEN' }, { status: 401 }));
  const draft = sessionStorage.getItem('flow-draft');
  renderContainer();
  expect(await screen.findByRole('button', { name: '카카오로 시작하기' })).toBeInTheDocument();
  expect(replace).not.toHaveBeenCalled();
  expect(sessionStorage.getItem('flow-draft')).toBe(draft);
  expect(calls).toEqual(['GET /api/me/onboarding', 'POST /api/auth/refresh']);
});
