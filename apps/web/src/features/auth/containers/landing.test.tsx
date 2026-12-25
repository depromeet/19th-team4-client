import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { SocialLoginButtons } from '../components/social-login-buttons';
import { LoginSheet } from './login-sheet';

const replace = vi.hoisted(() => vi.fn());
let search = '';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(search),
}));

const assign = vi.fn<(url: string) => void>();

beforeEach(() => {
  search = '';
  vi.stubGlobal(
    'window',
    Object.create(window, {
      location: { value: { assign, search: '', href: 'http://localhost/' } },
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  assign.mockReset();
  replace.mockReset();
  sessionStorage.clear();
});

it('주소에 login 이 있을 때만 기존 계정 로그인 시트를 열고, 닫으면 주소에서 뗀다', () => {
  const { rerender } = render(<LoginSheet />);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  search = 'login=1';
  rerender(<LoginSheet />);
  expect(screen.getByRole('dialog', { name: '기존 계정으로 로그인하기' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '닫기' }));
  expect(replace).toHaveBeenCalledWith('/', { scroll: false });
});

it('카카오를 누르면 연결 중으로 바뀌고 다른 버튼을 막은 채 인증으로 이동한다', () => {
  render(<SocialLoginButtons entry="landing" />);
  fireEvent.click(screen.getByRole('button', { name: '카카오로 시작하기' }));

  expect(assign).toHaveBeenCalledExactlyOnceWith('/auth/kakao/login?entry=landing');
  expect(screen.getByRole('button', { name: /연결 중/ })).toHaveTextContent('연결 중…');
  expect(screen.getByRole('button', { name: '네이버로 시작하기' })).toBeDisabled();
  expect(screen.getByRole('button', { name: '애플로 시작하기' })).toBeDisabled();
});

it('아직 연결되지 않은 로그인은 준비 중이라고 알리고 이동하지 않는다', () => {
  render(<SocialLoginButtons entry="landing" />);
  fireEvent.click(screen.getByRole('button', { name: '네이버로 시작하기' }));
  expect(screen.getByRole('status')).toHaveTextContent('네이버 로그인은 준비 중이에요');
  expect(assign).not.toHaveBeenCalled();
});

it('온보딩에서는 저장된 입력값이 있어야 인증을 시작한다', () => {
  render(<SocialLoginButtons entry="onboarding" />);
  const button = screen.getByRole('button', { name: '카카오로 시작하기' });
  fireEvent.click(button);
  expect(screen.getByRole('alert')).toBeInTheDocument();
  expect(assign).not.toHaveBeenCalled();

  sessionStorage.setItem('flow-draft', JSON.stringify({ requestKey: 'reading-1' }));
  fireEvent.click(button);
  expect(assign).toHaveBeenCalledExactlyOnceWith('/auth/kakao/login?entry=onboarding');
});
