import type { StoneResponse } from '@moun/api/server';
import { fireEvent, render, screen } from '@testing-library/react';
import { motionValue } from 'motion/react';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';

import { ShareSheet } from './share-sheet';

const stones = Array.from({ length: 11 }, (_, i): StoneResponse => ({
  id: i + 1,
  wishId: 1,
  type: i ? 'MISSION' : 'FOUNDATION',
  status: 'STACKED',
  element: 'WOOD',
  stoneDate: '2026-12-12',
}));

function Sheet(props: { onClose?: () => void; onChannel?: () => void }) {
  const [index, setIndex] = useState(0);
  return (
    <ShareSheet
      dayCount={11}
      height="20cm"
      wish="올해 안에 취뽀하기"
      stones={stones}
      progress={motionValue(1)}
      index={index}
      onIndexChange={setIndex}
      onClose={props.onClose ?? vi.fn()}
      onEdit={vi.fn()}
      onChannel={props.onChannel}
    />
  );
}

it('카드와 전체 돌탑을 고르면 설명이 바뀌고, 둘 다 단계 기준값과 소원을 보여준다', () => {
  render(<Sheet />);
  const sheet = screen.getByRole('dialog', { name: '간절함을 공유해볼까요?' });
  expect(sheet).toHaveFocus();
  expect(sheet).toHaveTextContent('카드 한 장으로 깔끔하게 보내요');
  expect(screen.getAllByText('20cm')).toHaveLength(1);
  expect(screen.getByText('11일째 · 20cm')).toBeInTheDocument();
  expect(screen.getAllByText(/올해 안에\s*취뽀하기/)).toHaveLength(2); // 카드 두 줄, 긴 이미지 pill

  fireEvent.click(screen.getByRole('button', { name: '전체 돌탑' }));
  expect(sheet).toHaveTextContent('돌 11개가 한 장에 다 담겨요');
  expect(screen.getByRole('button', { name: '전체 돌탑' })).toHaveAttribute('aria-pressed', 'true');
});

// 밀기는 motion pan 이 프레임마다 처리해 jsdom 에서 재현하기 어려워 e2e 에서 확인한다.
it('Escape 나 시트 바깥을 누르면 닫는다', () => {
  const onClose = vi.fn();
  const { container } = render(<Sheet onClose={onClose} />);
  fireEvent.keyDown(window, { key: 'Escape' });
  fireEvent.click(container.firstElementChild!);
  expect(onClose).toHaveBeenCalledTimes(2);
});

it('채널 동작이 없으면 채널 버튼을 누를 수 없다', () => {
  const onChannel = vi.fn();
  const { unmount } = render(<Sheet />);
  expect(screen.getByRole('button', { name: '저장' })).toBeDisabled();
  unmount();
  render(<Sheet onChannel={onChannel} />);
  fireEvent.click(screen.getByRole('button', { name: '카카오톡' }));
  expect(onChannel).toHaveBeenCalledWith('kakao');
});
