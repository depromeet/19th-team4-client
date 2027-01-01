import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { Landing } from './landing';
import { SocialLoginButtons } from './social-login-buttons';

function mockLocation(search = '?reading=reading-1') {
  const assign = vi.fn<(url: string) => void>();
  const location = { assign, href: 'https://app.example/' + search, search };
  vi.stubGlobal('window', Object.create(window, { location: { value: location } }));
  return assign;
}

afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

it('사주 확인은 약관으로 연결하고, 카카오 로그인은 초안 없이 바로 시작한다', () => {
  const assign = mockLocation();
  render(<Landing />);
  expect(screen.getByRole('link', { name: '사주 확인하기' })).toHaveAttribute('href', '/terms');
  fireEvent.click(screen.getByRole('button', { name: '카카오 로그인' }));

  expect(assign).toHaveBeenCalledTimes(1);
  expect(assign).toHaveBeenCalledWith('/auth/kakao/login?entry=landing');
  expect(sessionStorage.getItem('kakao-oauth-state')).toBeNull();
});

it('알림 화면에서는 초안이 있어야 인증을 시작하고 기존 사주 주소를 보존한다', () => {
  const assign = mockLocation();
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

it('알림 로그인 실패는 토스트로 알리고 주소에서 실패 표시만 지운다', () => {
  const replace = vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});
  mockLocation('?reading=reading-1&loginError=1');
  render(<SocialLoginButtons entry="notify" />);
  expect(screen.getByRole('alert')).toHaveTextContent('로그인을 완료하지 못했어요');
  expect(String(replace.mock.calls[0]?.[2])).toBe('https://app.example/?reading=reading-1');
});
