import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import { Activity } from 'react';

import { clearFlowDraft, readFlowDraft, updateFlowDraft } from '@/shared/stores/flow-draft';

import { SajuAnalyzingContainer } from './saju-analyzing-container';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), bfcacheId: 'a' }) }));
vi.mock('nuqs', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useQueryState: () => ['career'],
}));

const pending = { status: 200, data: { status: 'PENDING' } };
// 분석 요청(POST)은 15초 뒤에 응답하고, 결과 조회는 계속 진행 중이다.
const fetchMock = vi.fn((_url: string, init?: RequestInit) =>
  init?.method === 'POST'
    ? new Promise((resolve) => setTimeout(() => resolve(Response.json(pending)), 15_000))
    : Promise.resolve(Response.json(pending)),
);
const client = () => new QueryClient();
const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', fetchMock);
  clearFlowDraft();
  updateFlowDraft({
    profile: {
      name: '하늘',
      gender: 'FEMALE',
      birthDate: '2001-01-18',
      birthTime: null,
      calendarType: 'SOLAR',
    },
    concernCategory: 'CAREER',
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  fetchMock.mockClear();
});

it('요청을 보낸 때부터 20초가 지나면 지연 상태로 바꾸고, 요청이 끝나도 다시 재지 않는다', async () => {
  render(
    <QueryClientProvider client={client()}>
      <SajuAnalyzingContainer />
    </QueryClientProvider>,
  );

  await advance(19_999);
  expect(screen.queryByText('생각보다 오래 걸리고 있어요')).not.toBeInTheDocument();
  await advance(1);
  expect(screen.getByText('생각보다 오래 걸리고 있어요')).toBeInTheDocument();
});

it('화면이 숨겨진 동안 요청이 끝나도, 다시 보이면 결과를 이어서 확인한다', async () => {
  const queryClient = client();
  const view = (mode: 'visible' | 'hidden') => (
    <QueryClientProvider client={queryClient}>
      <Activity mode={mode}>
        <SajuAnalyzingContainer />
      </Activity>
    </QueryClientProvider>
  );
  const { rerender } = render(view('visible'));
  await advance(1_000);
  rerender(view('hidden'));
  await advance(15_000);
  expect(readFlowDraft().submitted).toBe(true);

  rerender(view('visible'));
  await advance(2_000);
  expect(fetchMock.mock.calls.filter(([, init]) => init?.method !== 'POST')).not.toHaveLength(0);
});
