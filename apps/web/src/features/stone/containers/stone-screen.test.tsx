import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { StoneScreen } from './stone-screen';

it('주춧돌 놓기를 완료하면 홈 이동을 요청한다', async () => {
  const onFoundationPlaced = vi.fn();
  render(<StoneScreen page="foundation" onFoundationPlaced={onFoundationPlaced} />);
  fireEvent.click(screen.getByRole('button', { name: '주춧돌 놓으러 가기' }));
  expect(onFoundationPlaced).toHaveBeenCalledOnce();
});

it('홈으로 직접 진입하면 주춧돌 소개 대신 홈을 보여준다', () => {
  render(<StoneScreen page="home" />);
  expect(screen.getByText('오늘의 개운 법')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '주춧돌 놓으러 가기' })).not.toBeInTheDocument();
});

it('홈 로딩과 오류에 개운법 상태를 표시하고 다시 시도한다', () => {
  const retry = vi.fn();
  const { rerender } = render(<StoneScreen page="home" homeState="pending" />);
  expect(screen.getByRole('status', { name: '개운법을 불러오는 중' })).toBeInTheDocument();
  expect(screen.queryByRole('img', { name: /번째 돌/ })).not.toBeInTheDocument();
  rerender(<StoneScreen page="home" homeState="error" onHomeRetry={retry} />);
  expect(screen.getByText('개운법을 불러오지 못했어요')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '다시' }));
  expect(retry).toHaveBeenCalledOnce();
});

it('서버에서 받은 주춧돌 속성을 표시하고 알 수 없는 값은 임의의 오행으로 표시하지 않는다', () => {
  const home = {
    wish: { id: 1, content: '소원', startedOn: '2026-12-12', dayCount: 1 },
    receivedStones: [
      {
        id: 1,
        wishId: 1,
        type: 'FOUNDATION' as const,
        status: 'RECEIVED' as const,
        element: 'FIRE',
        stoneDate: '2026-12-12',
      },
    ],
    stackedStones: [],
    stackedStoneCount: 0,
    dailyMission: { id: 5, name: '미션', missionDate: '2026-12-12', status: 'ASSIGNED' as const },
  };
  const { rerender } = render(<StoneScreen page="foundation" home={home} previewName="민지" />);
  expect(screen.getByText('火 · 불의 기운')).toBeInTheDocument();
  expect(screen.getByText('민지님에게 필요한 기운을 담았어요')).toBeInTheDocument();
  rerender(
    <StoneScreen
      page="foundation"
      home={{
        ...home,
        receivedStones: [],
        stackedStones: [{ ...home.receivedStones[0]!, element: 'UNKNOWN' }],
      }}
    />,
  );
  expect(screen.getByText('주춧돌에 기운을 담았어요')).toBeInTheDocument();
  expect(screen.getByText('나에게 필요한 기운을 담았어요')).toBeInTheDocument();
  expect(screen.queryByText('木 · 새싹의 기운')).not.toBeInTheDocument();
});

it('오늘의 미션 오행에 맞는 배지를 표시하고 속성이 없으면 임의의 목 배지를 표시하지 않는다', () => {
  const { rerender } = render(<StoneScreen page="home" missionElement="FIRE" />);
  expect(screen.getByText('火')).toBeInTheDocument();
  expect(screen.queryByText('木')).not.toBeInTheDocument();
  rerender(<StoneScreen page="home" />);
  expect(screen.queryByText('火')).not.toBeInTheDocument();
  expect(screen.queryByText('木')).not.toBeInTheDocument();
});
