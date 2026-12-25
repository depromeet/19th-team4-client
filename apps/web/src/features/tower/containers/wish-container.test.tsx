import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';

import { clearFlowDraft, readFlowDraft, updateFlowDraft } from '@/shared/stores/flow-draft';

import { WishContainer } from './wish-container';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

const requestKey = '3f2b6a1e-8c4d-4b7a-9e2f-1a2b3c4d5e6f';
const searchParams = Promise.resolve({});

async function renderWish() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await act(async () =>
    render(
      <QueryClientProvider client={client}>
        <WishContainer searchParams={searchParams} title={null} suggestionsFallback={null} />
      </QueryClientProvider>,
    ),
  );
  return screen.getByRole('textbox', { name: '소원' });
}
const pressEnter = (element: HTMLElement) => fireEvent.keyDown(element, { key: 'Enter' });

beforeEach(() => {
  clearFlowDraft();
  push.mockClear();
  updateFlowDraft({ requestKey });
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json({
        status: 200,
        data: { main: ['3월 전에 서류 합격 3곳 받기', '가'.repeat(19), '취업하기'] },
      }),
    ),
  );
});
afterEach(() => vi.unstubAllGlobals());

it('추천은 입력칸만 채우고, 글자를 고치면 선택이 풀리며, Enter 로 넘어간다', async () => {
  const input = await renderWish();
  const pill = await screen.findByRole('button', { name: '3월 전에 서류 합격 3곳 받기' });
  expect(screen.queryByRole('button', { name: '가'.repeat(19) })).not.toBeInTheDocument();

  fireEvent.click(pill);
  expect(input).toHaveValue('3월 전에 서류 합격 3곳 받기');
  expect(input).toHaveFocus();
  expect(pill).toHaveAttribute('aria-pressed', 'true');
  expect(push).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: '취업하기' }));
  expect(pill).toHaveAttribute('aria-pressed', 'false');
  pressEnter(input);
  expect(push).toHaveBeenCalledExactlyOnceWith('/towers/new/complete');
  expect(readFlowDraft().wish).toEqual({ requestKey, content: '취업하기', source: 'suggestion' });

  fireEvent.change(input, { target: { value: '취업하기!' } });
  expect(screen.getByRole('button', { name: '취업하기' })).toHaveAttribute('aria-pressed', 'false');
  pressEnter(input);
  expect(readFlowDraft().wish).toMatchObject({ content: '취업하기!', source: 'custom' });
});

it('18자를 넘기면 입력은 두고 오류로 알리며 Enter 로 넘어가지 않는다. 비어 있어도 넘어가지 않는다', async () => {
  const input = await renderWish();
  pressEnter(input);
  fireEvent.change(input, { target: { value: '🍀'.repeat(21) } });
  expect(input).toHaveValue('🍀'.repeat(21));
  expect(screen.getByRole('alert')).toHaveTextContent('소원은 18자까지 쓸 수 있어요');
  expect(screen.getByText('21/18')).toBeInTheDocument();
  pressEnter(input);
  expect(push).not.toHaveBeenCalled();

  fireEvent.change(input, { target: { value: '🍀'.repeat(18) } });
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
