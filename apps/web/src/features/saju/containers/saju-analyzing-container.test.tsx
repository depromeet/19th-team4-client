import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Activity } from 'react';

import { getGetSajuAnalysisQueryKey } from '@moun/api/server';

import { clearFlowDraft, readFlowDraft, updateFlowDraft } from '@/shared/stores/flow-draft';

import { SajuAnalyzingContainer } from './saju-analyzing-container';

const replace = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace, bfcacheId: 'a' }) }));
vi.mock('nuqs', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useQueryState: () => ['career'],
}));

let analysisStatus = 'PENDING';
const analysis = () => Response.json({ status: 200, data: { status: analysisStatus } });
// 분석 요청(POST)은 15초 뒤에 응답하고, 결과 조회는 analysisStatus 를 돌려준다.
const fetchMock = vi.fn((_url: string, init?: RequestInit) =>
  init?.method === 'POST'
    ? new Promise((resolve) => setTimeout(() => resolve(analysis()), 15_000))
    : Promise.resolve(analysis()),
);
const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
const posts = () => fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST').length;
const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  analysisStatus = 'PENDING';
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
  replace.mockClear();
});

it('요청을 보낸 때부터 20초가 지나면 지연 상태로 바꾸고, [다시 시도]는 같은 키로 다시 요청한다', async () => {
  render(
    <QueryClientProvider client={client()}>
      <SajuAnalyzingContainer />
    </QueryClientProvider>,
  );

  await advance(19_999);
  expect(screen.queryByText('생각보다 오래 걸리고 있어요')).not.toBeInTheDocument();
  await advance(1);
  expect(screen.getByText('생각보다 오래 걸리고 있어요')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
  await advance(1);
  expect(posts()).toBe(2);
});

it('분석 요청이 20초 넘게 응답하지 않으면 [다시 시도]는 같은 키로 다시 보낸다', async () => {
  fetchMock.mockImplementationOnce(() => new Promise(() => {}));
  render(
    <QueryClientProvider client={client()}>
      <SajuAnalyzingContainer />
    </QueryClientProvider>,
  );

  await advance(20_001);
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
  await advance(1);
  expect(posts()).toBe(2);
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

it('분석 요청이 실패하면 진행 중이던 단계를 실패로 두고 기다리지 않으며, [확인]으로 마지막 입력 화면에 돌아간다', async () => {
  fetchMock.mockImplementationOnce(() =>
    Promise.resolve(Response.json({ code: 'INTERNAL' }, { status: 500 })),
  );
  render(
    <QueryClientProvider client={client()}>
      <SajuAnalyzingContainer />
    </QueryClientProvider>,
  );

  await advance(1);
  expect(screen.getByRole('alertdialog')).toHaveTextContent('분석에 실패했어요');
  expect(screen.getByText('(실패)').closest('li')).toHaveTextContent('타고난 기운 읽기');
  // 실패한 단계에서 멈추고, 20초가 지나도 지연 상태로 바꾸지 않는다.
  await advance(25_000);
  expect(screen.getByText('(실패)').closest('li')).toHaveTextContent('타고난 기운 읽기');
  expect(screen.queryByText('생각보다 오래 걸리고 있어요')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '확인' }));
  expect(replace).toHaveBeenCalledWith('/onboarding?step=concern');
});

it('연결이 끊기면 Network 상태를 보여주고, 연결된 뒤 [다시 시도]는 요청을 두 번 보내지 않는다', async () => {
  onlineManager.setOnline(false);
  render(
    <QueryClientProvider client={client()}>
      <SajuAnalyzingContainer />
    </QueryClientProvider>,
  );
  const retry = screen.getByRole('button', { name: '다시 시도' });
  expect(screen.getByText('인터넷 연결이 끊겼어요')).toBeInTheDocument();
  expect(retry).toBeDisabled();

  // 연결되면 멈춰 있던 요청은 TanStack 이 이어서 보내므로, [다시 시도]는 새로 보내지 않는다.
  act(() => onlineManager.setOnline(true));
  await advance(10);
  expect(retry).toBeEnabled();
  fireEvent.click(retry);
  expect(screen.queryByText('인터넷 연결이 끊겼어요')).not.toBeInTheDocument();
  // 진행 중이던 요청의 응답을 버리지 않고 이어서 조회한다.
  await advance(15_000);
  expect(posts()).toBe(1);
  expect(readFlowDraft().submitted).toBe(true);
  expect(fetchMock.mock.calls.length).toBeGreaterThan(1);
});

it('결과 조회가 실패하면 지연 상태를 보여주고, [다시 시도]는 다시 조회만 한다', async () => {
  updateFlowDraft({ requestKey: 'k', submitted: true });
  fetchMock.mockImplementationOnce(() => Promise.resolve(Response.json({}, { status: 500 })));
  render(
    <QueryClientProvider client={client()}>
      <SajuAnalyzingContainer />
    </QueryClientProvider>,
  );
  await advance(10);
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
  await advance(10);
  expect(screen.getByRole('list', { name: '분석 단계' })).toBeInTheDocument();
  expect(posts()).toBe(0);
});

it('지난 실패 결과가 남은 같은 키로 다시 분석하면 실패 Alert 를 열지 않는다', async () => {
  updateFlowDraft({ requestKey: 'k' });
  const queryClient = client();
  queryClient.setQueryData(getGetSajuAnalysisQueryKey('k'), {
    status: 200,
    data: { status: 'FAILED' },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <SajuAnalyzingContainer />
    </QueryClientProvider>,
  );
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  await advance(1_000);
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  expect(posts()).toBe(1);
});

it.each([
  ['birthDate', 'birth-date', '생년월일'],
  ['calendarType', 'birth-date', '생년월일'],
  ['name', 'concern', '분석에 실패했어요'],
  [undefined, 'concern', '분석에 실패했어요'],
] as const)('입력 오류의 필드가 %s이면 %s 단계로 돌아간다', async (field, step, message) => {
  const errors = field ? [{ field, reason: '입력 오류' }] : undefined;
  fetchMock.mockResolvedValueOnce(
    Response.json({ code: 'INVALID_INPUT', errors }, { status: 400 }),
  );
  render(
    <QueryClientProvider client={client()}>
      <SajuAnalyzingContainer />
    </QueryClientProvider>,
  );
  await advance(1);
  expect(screen.getByRole('alertdialog')).toHaveTextContent(message);
  fireEvent.click(screen.getByRole('button', { name: '확인' }));
  expect(replace).toHaveBeenCalledWith(`/onboarding?step=${step}`);
});
