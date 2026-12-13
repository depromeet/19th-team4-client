import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { StoneScreen } from './stone-screen';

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
