import { ApiError } from '@moun/api';
import {
  onlineManager,
  QueryClient,
  QueryClientProvider,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { ClientBoundary } from './client-boundary';

function Data({ load }: { load: () => Promise<string> }) {
  const { data } = useSuspenseQuery({ queryKey: ['data'], queryFn: load });
  return <p>{data}</p>;
}

describe('ClientBoundary', () => {
  afterEach(() => onlineManager.setOnline(true));

  it('로딩 중에는 fallback, 실패하면 오류 안내, 다시 시도하면 데이터를 보여준다', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    let fail!: (error: unknown) => void;
    const load = vi
      .fn<() => Promise<string>>()
      .mockImplementationOnce(() => new Promise((_, reject) => (fail = reject)))
      .mockResolvedValueOnce('불러왔어요');

    await render(
      <QueryClientProvider client={client}>
        <ClientBoundary fallback={<p>불러오는 중</p>}>
          <Data load={load} />
        </ClientBoundary>
      </QueryClientProvider>,
    );

    await expect.element(page.getByText('불러오는 중')).toBeVisible();
    fail(new ApiError(404, 'NOT_FOUND', '찾을 수 없어요.'));
    await expect.element(page.getByText('찾을 수 없어요.')).toBeVisible();
    await page.getByRole('button', { name: '다시 시도' }).click();
    await expect.element(page.getByText('불러왔어요')).toBeVisible();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('화면 전용 실패 상태가 있으면 그것을 보여주고, 다시 시도할 수 있다', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('실패'))
      .mockResolvedValueOnce('불러왔어요');

    await render(
      <QueryClientProvider client={client}>
        <ClientBoundary
          fallback={null}
          errorFallback={({ reset }) => <button onClick={reset}>운세 다시 시도</button>}
        >
          <Data load={load} />
        </ClientBoundary>
      </QueryClientProvider>,
    );

    await page.getByRole('button', { name: '운세 다시 시도' }).click();
    await expect.element(page.getByText('불러왔어요')).toBeVisible();
  });

  it('오프라인이면 로딩 대신 Network 상태를 보여주고, 연결되면 불러온다', async () => {
    onlineManager.setOnline(false);
    const client = new QueryClient();

    await render(
      <QueryClientProvider client={client}>
        <ClientBoundary fallback={<p>불러오는 중</p>}>
          <Data load={() => Promise.resolve('불러왔어요')} />
        </ClientBoundary>
      </QueryClientProvider>,
    );

    await expect.element(page.getByText('인터넷 연결이 끊겼어요')).toBeVisible();
    onlineManager.setOnline(true);
    await expect.element(page.getByText('불러왔어요')).toBeVisible();
  });
});
