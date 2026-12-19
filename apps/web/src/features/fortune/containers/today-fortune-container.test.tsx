import { getGetTodayFortuneQueryKey } from '@moun/api/server';
import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';

import { TodayFortuneContainer } from './today-fortune-container';

afterEach(() => onlineManager.setOnline(true));

it('오프라인에서 가진 운세가 오늘 것이 아니면 실패(B) 화면을 보여준다', () => {
  const client = new QueryClient();
  client.setQueryData(getGetTodayFortuneQueryKey(), { data: { fortuneDate: '2000-01-01' } });
  onlineManager.setOnline(false);
  const { unmount } = render(
    <QueryClientProvider client={client}>
      <TodayFortuneContainer />
    </QueryClientProvider>,
  );
  expect(screen.getByText('오늘의 운세를 불러오지 못했어요')).toBeInTheDocument();
  unmount();
});
