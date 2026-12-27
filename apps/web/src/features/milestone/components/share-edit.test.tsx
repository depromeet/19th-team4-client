import type { StoneResponse } from '@moun/api/server';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { expect, it, vi } from 'vitest';

import { DEFAULT_EDITS } from '@/features/milestone/utils/share-layout';

import { ShareEdit } from './share-edit';

const stones = Array.from({ length: 11 }, (_, i): StoneResponse => ({
  id: i + 1,
  wishId: 1,
  type: i ? 'MISSION' : 'FOUNDATION',
  status: 'STACKED',
  element: 'WOOD',
  stoneDate: '2026-12-12',
}));

function Edit(props: Partial<ComponentProps<typeof ShareEdit>>) {
  return (
    <ShareEdit
      dayCount={11}
      height="30.2cm"
      wish="올해 안에 취뽀하기"
      stones={stones}
      kind="card"
      initial={DEFAULT_EDITS}
      onClose={vi.fn()}
      onDone={vi.fn()}
      {...props}
    />
  );
}

it('배경 3종 중 하나를 고르고, 스위치를 끄면 소원을 뺀다', () => {
  render(<Edit />);
  const radios = screen.getAllByRole('radio');
  expect(radios.map((radio) => radio.getAttribute('aria-label'))).toEqual([
    '기본 배경',
    '흰색 배경',
    '내 돌 색 배경',
  ]);
  expect(screen.getByRole('radio', { name: '기본 배경' })).toBeChecked();
  fireEvent.click(screen.getByRole('radio', { name: '내 돌 색 배경' }));
  expect(screen.getByRole('radio', { name: '내 돌 색 배경' })).toBeChecked();
  expect(screen.getByRole('radio', { name: '기본 배경' })).not.toBeChecked();

  expect(screen.getByText(/올해 안에\s*취뽀하기/)).toBeInTheDocument();
  const toggle = screen.getByRole('switch', { name: '소원 보여주기' });
  expect(toggle).toBeChecked();
  fireEvent.click(toggle);
  expect(toggle).not.toBeChecked();
  expect(screen.queryByText(/올해 안에\s*취뽀하기/)).toBeNull();
  expect(screen.getByText('30.2cm')).toBeInTheDocument();
});

it('소원이 없으면 스위치를 보여주지 않는다', () => {
  render(<Edit wish={null} />);
  expect(screen.queryByRole('switch')).toBeNull();
});

it('바꾼 게 없으면 뒤로 가기와 Escape 로 바로 닫고, [완료]는 고른 값을 넘긴다', () => {
  const onClose = vi.fn();
  const onDone = vi.fn();
  render(<Edit onClose={onClose} onDone={onDone} />);
  fireEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(onClose).toHaveBeenCalledTimes(2);
  fireEvent.click(screen.getByRole('radio', { name: '흰색 배경' }));
  fireEvent.click(screen.getByRole('button', { name: '완료' }));
  expect(onDone).toHaveBeenCalledWith({ background: 'white', showWish: true });
});

it('바꾼 게 있으면 그만할지 묻고, 계속 편집하거나 그만한다', () => {
  const onClose = vi.fn();
  render(<Edit onClose={onClose} />);
  fireEvent.click(screen.getByRole('switch', { name: '소원 보여주기' }));
  fireEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));
  expect(onClose).not.toHaveBeenCalled();
  const dialog = screen.getByRole('alertdialog', { name: '편집을 그만할까요?' });
  expect(dialog).toHaveTextContent('바꾼 내용은 저장되지 않아요.');
  fireEvent.click(screen.getByRole('button', { name: '계속 편집' }));
  expect(screen.queryByRole('alertdialog')).toBeNull();
  fireEvent.keyDown(window, { key: 'Escape' });
  fireEvent.click(screen.getByRole('button', { name: '그만하기' }));
  expect(onClose).toHaveBeenCalledOnce();
});
