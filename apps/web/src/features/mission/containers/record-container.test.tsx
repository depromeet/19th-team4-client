import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';
import { afterEach, expect, it, vi } from 'vitest';

import { RecordContainer } from './record-container';

const replace = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace }),
}));

const mission = {
  id: 5,
  name: '책상에 초록 물건 두기',
  missionDate: '2026-12-12',
  status: 'ASSIGNED',
  drawNo: 1,
  remainingRedraws: 1,
  element: 'WOOD',
  description: '설명',
  sajuReason: '사주',
  wishReason: '소원',
};
const stone = {
  id: 101,
  wishId: 1,
  type: 'MISSION',
  status: 'RECEIVED',
  element: 'WOOD',
  stoneDate: '2026-12-12',
};

async function renderRecord(status = 'ASSIGNED') {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      Response.json({
        status: 200,
        data: url.endsWith('/complete') ? stone : { ...mission, status },
      }),
    ),
  );
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  await act(async () =>
    render(
      <QueryClientProvider client={client}>
        <Suspense fallback={null}>
          <RecordContainer params={Promise.resolve({ id: '5' })} />
        </Suspense>
      </QueryClientProvider>,
    ),
  );
  return client;
}

afterEach(() => {
  replace.mockReset();
  vi.unstubAllGlobals();
});

it('완료한 뒤 화면을 옮기는 동안 완료 안내로 바뀌지 않는다', async () => {
  window.history.replaceState(null, '', '/missions/5/record');
  const client = await renderRecord();
  fireEvent.click(screen.getByRole('button', { name: '기록 안하기' }));
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/towers/1/lift?stone=101'));
  await waitFor(() =>
    expect(client.getQueryData(['/daily-missions/today'])).toMatchObject({
      data: { status: 'COMPLETED' },
    }),
  );
  expect(screen.queryByText('이미 오늘의 돌을 받았어요')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: '기록 안하기' })).toBeDisabled();
});

it('이미 완료한 미션의 기록 화면에 들어오면 완료를 안내한다', async () => {
  await renderRecord('COMPLETED');
  expect(screen.getByText('이미 오늘의 돌을 받았어요')).toBeInTheDocument();
});
