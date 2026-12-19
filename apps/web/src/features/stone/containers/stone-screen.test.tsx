import { fireEvent, render, screen } from '@testing-library/react';
import type { HomeResponse } from '@moun/api/server';
import { expect, it, vi } from 'vitest';

import { StoneScreen } from './stone-screen';

it('홈으로 직접 진입하면 주춧돌 소개 대신 홈을 보여준다', () => {
  render(<StoneScreen page="home" />);
  expect(screen.getByText('오늘의 개운 법')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '돌탑 보기' })).toBeEnabled();
  expect(screen.queryByRole('button', { name: '다음' })).not.toBeInTheDocument();
});

it('홈 로딩과 오류에 개운법 상태를 표시하고 다시 시도한다', () => {
  const retry = vi.fn();
  const { rerender } = render(<StoneScreen page="home" homeState="pending" />);
  expect(screen.getByRole('status', { name: '개운법을 불러오는 중' })).toBeInTheDocument();
  expect(screen.queryByRole('img', { name: /번째 돌/ })).not.toBeInTheDocument();
  rerender(<StoneScreen page="home" homeState="error" onRetry={retry} />);
  expect(screen.getByText('개운법을 불러오지 못했어요')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
  expect(retry).toHaveBeenCalledOnce();
});

it('오늘의 미션 오행에 맞는 배지를 표시하고 속성이 없으면 임의의 목 배지를 표시하지 않는다', () => {
  const { rerender } = render(<StoneScreen page="home" missionElement="FIRE" />);
  expect(screen.getByText('火')).toBeInTheDocument();
  expect(screen.queryByText('木')).not.toBeInTheDocument();
  rerender(<StoneScreen page="home" />);
  expect(screen.queryByText('火')).not.toBeInTheDocument();
  expect(screen.queryByText('木')).not.toBeInTheDocument();
});

it('운세와 소원을 받는 동안 실패 문구 대신 자리만 보여준다', () => {
  const { rerender } = render(<StoneScreen page="home" homeState="pending" fortunePending />);
  expect(screen.getByRole('status', { name: '오늘의 운세를 불러오는 중' })).toBeInTheDocument();
  expect(screen.queryByText('오늘의 운세를 불러오지 못했어요')).not.toBeInTheDocument();
  expect(screen.queryByText('돌탑을 불러오고 있어요')).not.toBeInTheDocument();
  rerender(<StoneScreen page="home" homeState="pending" fortune="준비한 만큼 돌아오는 날" />);
  expect(screen.getByText('준비한 만큼 돌아오는 날')).toBeInTheDocument();
  rerender(<StoneScreen page="home" homeState="error" />);
  expect(screen.getByText('오늘의 운세를 불러오지 못했어요')).toBeInTheDocument();
});

it('미션만 받지 못하면 돌탑은 그대로 두고 카드만 오류로 바꾼다', () => {
  const retry = vi.fn();
  const home = {
    wish: {
      id: 1,
      content: '소원',
      startedOn: '2026-12-01',
      dayCount: 3,
    },
    stackedStones: [
      { id: 1, wishId: 1, type: 'FOUNDATION', status: 'STACKED', element: 'WOOD', stoneDate: '' },
    ],
    receivedStones: [],
    stackedStoneCount: 1,
    dailyMission: { id: 1, name: '미션', missionDate: '', status: 'COMPLETED' },
  } satisfies HomeResponse;
  const { rerender } = render(
    <StoneScreen page="home" home={home} missionState="error" onRetry={retry} />,
  );
  expect(screen.getByRole('img', { name: '1번째 돌' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
  expect(retry).toHaveBeenCalledOnce();
  rerender(<StoneScreen page="home" home={home} />);
  expect(screen.getByRole('button', { name: '알림 받기' })).toBeEnabled();
  expect(screen.getByRole('link', { name: '마이페이지' })).toHaveAttribute('href', '/my');
});
