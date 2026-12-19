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
  window.history.replaceState(null, '', '/missions/5/record');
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

it('연속 제출해도 한 번만 완료하고 화면 이동 전에 홈과 미션을 갱신한다', async () => {
  const client = await renderRecord();
  client.setQueryData(['/home'], {
    data: { wish: { id: stone.wishId }, dailyMission: mission, receivedStones: [] },
  });
  const skip = screen.getByRole('button', { name: '기록 안하기' });
  fireEvent.click(skip);
  fireEvent.click(skip);
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/towers/1/lift?stone=101'));
  expect(replace).toHaveBeenCalledOnce();
  expect(
    vi.mocked(fetch).mock.calls.filter(([url]) => String(url).endsWith('/complete')),
  ).toHaveLength(1);
  expect(client.getQueryData(['/daily-missions/today'])).toMatchObject({
    data: { status: 'COMPLETED' },
  });
  expect(client.getQueryData(['/home'])).toMatchObject({
    data: { dailyMission: { status: 'COMPLETED' }, receivedStones: [stone] },
  });
  expect(screen.queryByText('이미 오늘의 돌을 받았어요')).not.toBeInTheDocument();
  expect(skip).toBeDisabled();
});

it('이미 완료한 미션의 기록 화면에 들어오면 완료를 안내한다', async () => {
  await renderRecord('COMPLETED');
  expect(screen.getByText('이미 오늘의 돌을 받았어요')).toBeInTheDocument();
});

it('완료 요청이 실패하면 다시 보낼 수 있다', async () => {
  await renderRecord();
  vi.mocked(fetch).mockResolvedValueOnce(Response.json({ code: 'ERROR' }, { status: 500 }));
  const skip = screen.getByRole('button', { name: '기록 안하기' });
  fireEvent.click(skip);
  expect(await screen.findByRole('alert')).toHaveTextContent('미션 완료를 저장하지 못했어요.');
  fireEvent.click(skip);
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/towers/1/lift?stone=101'));
});
