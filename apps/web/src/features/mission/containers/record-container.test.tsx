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

async function renderRecord(status = 'ASSIGNED', id = mission.id) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      Response.json({
        status: 200,
        data: url.endsWith('/complete') ? stone : { ...mission, status, id },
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
  client.setQueryData(['/home'], {
    data: { wish: { id: stone.wishId }, dailyMission: mission, receivedStones: [] },
  });
  fireEvent.click(screen.getByRole('button', { name: '기록 안하기' }));
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/towers/1/lift?stone=101'));
  await waitFor(() =>
    expect(client.getQueryData(['/daily-missions/today'])).toMatchObject({
      data: { status: 'COMPLETED' },
    }),
  );
  expect(client.getQueryData(['/home'])).toMatchObject({
    data: { dailyMission: { status: 'COMPLETED' }, receivedStones: [stone] },
  });
  expect(screen.queryByText('이미 오늘의 돌을 받았어요')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: '기록 안하기' })).toBeDisabled();
});

it('이미 완료한 미션의 기록 화면에 들어오면 완료를 안내한다', async () => {
  await renderRecord('COMPLETED');
  expect(screen.getByText('이미 오늘의 돌을 받았어요')).toBeInTheDocument();
});

it('기록 버튼을 연달아 눌러도 완료 요청은 한 번만 보낸다', async () => {
  window.history.replaceState(null, '', '/missions/5/record');
  await renderRecord();
  const skip = screen.getByRole('button', { name: '기록 안하기' });
  fireEvent.click(skip);
  fireEvent.click(skip);
  await waitFor(() => expect(replace).toHaveBeenCalledOnce());
  const completeCalls = vi
    .mocked(fetch)
    .mock.calls.filter(([url]) => String(url).endsWith('/daily-missions/5/complete'));
  expect(completeCalls).toHaveLength(1);
});

it('완료 요청이 실패하면 다시 보낼 수 있다', async () => {
  window.history.replaceState(null, '', '/missions/5/record');
  await renderRecord();
  let failed = false;
  vi.mocked(fetch).mockImplementation(async (url) => {
    if (String(url).endsWith('/complete') && !failed) {
      failed = true;
      return Response.json({ code: 'ERROR', message: '저장하지 못했어요.' }, { status: 500 });
    }
    return Response.json({
      status: 200,
      data: String(url).endsWith('/complete') ? stone : mission,
    });
  });
  fireEvent.click(screen.getByRole('button', { name: '기록 안하기' }));
  expect(
    await screen.findByText('미션 완료를 저장하지 못했어요. 다시 시도해주세요'),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '기록 안하기' }));
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/towers/1/lift?stone=101'));
});

it('날짜가 바뀌면 기록을 그대로 두고 다시 눌러도 재전송하지 않는다', async () => {
  await renderRecord();
  vi.mocked(fetch).mockResolvedValueOnce(
    Response.json({ code: 'MISSION_NOT_TODAY' }, { status: 409 }),
  );
  const input = screen.getByRole('textbox');
  fireEvent.change(input, { target: { value: '퇴근길 산책' } });
  const submit = screen.getByRole('button', { name: '기록하고 행운돌 받기' });
  fireEvent.click(submit);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    '날짜가 바뀌어 기록을 저장할 수 없어요.',
  );
  expect(input).toHaveValue('퇴근길 산책');
  expect(input).not.toHaveAttribute('readonly');
  fireEvent.click(submit);
  expect(
    vi.mocked(fetch).mock.calls.filter(([url]) => String(url).endsWith('/complete')),
  ).toHaveLength(1);
});

it('오늘의 미션이 바뀐 뒤 기록 안하기를 눌러도 새 미션을 완료하지 않는다', async () => {
  await renderRecord('ASSIGNED', 6);
  vi.mocked(fetch).mockClear();
  fireEvent.click(screen.getByRole('button', { name: '기록 안하기' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('오늘의 개운법을 확인해 주세요.');
  expect(fetch).not.toHaveBeenCalled();
});
