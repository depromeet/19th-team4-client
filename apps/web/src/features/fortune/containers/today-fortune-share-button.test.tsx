import { getGetTodayFortuneQueryKey } from '@moun/api/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { TodayFortuneShareButton } from './today-fortune-share-button';

afterEach(() => vi.unstubAllGlobals());

it('공유 시트가 없으면 운세를 클립보드에 복사한다', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  client.setQueryData(getGetTodayFortuneQueryKey(), {
    data: {
      fortuneDate: '2026-11-26',
      headline: '준비한 만큼 돌아오는 날',
      adviceBody: '지원서는 낮 시간에 보내보세요.',
    },
  });

  render(
    <QueryClientProvider client={client}>
      <TodayFortuneShareButton />
    </QueryClientProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: '오늘의 운세 공유' }));

  expect(await screen.findByText('운세를 복사했어요')).toBeInTheDocument();
  expect(writeText).toHaveBeenCalledWith(
    expect.stringContaining('준비한 만큼 돌아오는 날\n지원서는 낮 시간에 보내보세요.'),
  );
});
