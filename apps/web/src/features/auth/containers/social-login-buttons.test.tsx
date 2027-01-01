import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { SocialLoginButtons } from './social-login-buttons';

vi.mock('../providers', () => ({
  getLoginProviders: () => [
    { id: 'kakao', label: '카카오 로그인', path: '/auth/kakao/login' },
    { id: 'naver', label: '네이버 로그인', path: '/auth/naver/login' },
  ],
}));

afterEach(() => vi.unstubAllGlobals());

it('선택한 제공자에게만 원래 경로를 전달하고 다른 로그인 버튼을 잠근다', () => {
  const assign = vi.fn();
  vi.stubGlobal('window', Object.create(window, { location: { value: { assign } } }));
  render(<SocialLoginButtons returnTo="/my?dialog=withdraw" />);
  const kakao = screen.getByRole('button', { name: '카카오 로그인' });
  const naver = screen.getByRole('button', { name: '네이버 로그인' });
  fireEvent.click(naver);
  expect(naver).toHaveAttribute('aria-busy', 'true');
  expect(kakao).toBeDisabled();
  fireEvent.click(kakao);
  expect(assign).toHaveBeenCalledTimes(1);
  expect(assign).toHaveBeenCalledWith('/auth/naver/login?returnTo=%2Fmy%3Fdialog%3Dwithdraw');
});
