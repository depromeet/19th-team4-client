import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { SocialLoginButtons } from './social-login-buttons';
import { Landing } from './landing';

const assign = vi.fn<(url: string) => void>();

beforeEach(() => {
  vi.stubGlobal(
    'window',
    Object.create(window, {
      location: {
        value: {
          assign,
          href: 'https://app.example/?reading=reading-1',
          search: '?reading=reading-1',
        },
      },
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  assign.mockReset();
  sessionStorage.clear();
});

it('사주 확인은 약관으로 연결하고, 카카오 로그인은 초안 없이 바로 시작한다', () => {
  render(<Landing />);
  expect(screen.getByRole('link', { name: '사주 확인하기' })).toHaveAttribute('href', '/terms');
  fireEvent.click(screen.getByRole('button', { name: '카카오 로그인' }));

  expect(assign).toHaveBeenCalledTimes(1);
  expect(assign).toHaveBeenCalledWith('/auth/kakao/login?entry=landing');
  expect(sessionStorage.getItem('kakao-oauth-state')).toBeNull();
});

it('알림 화면에서는 초안이 있어야 인증을 시작하고 기존 사주 주소를 보존한다', () => {
  render(<SocialLoginButtons entry="notify" />);
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
  const button = screen.getByRole('button', { name: '카카오로 시작하기' });
  fireEvent.click(button);
  expect(screen.getByRole('alert')).toBeInTheDocument();
  expect(assign).not.toHaveBeenCalled();
  expect(sessionStorage.getItem('kakao-oauth-state')).toBeNull();

  sessionStorage.setItem('flow-draft', JSON.stringify({ requestKey: 'reading-1' }));
  fireEvent.click(button);
  expect(assign).toHaveBeenCalledTimes(1);
  expect(assign).toHaveBeenCalledWith('/auth/kakao/login?entry=notify&reading=reading-1');
});
