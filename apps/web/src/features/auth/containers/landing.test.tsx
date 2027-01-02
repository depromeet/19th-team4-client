import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type Link from 'next/link';
import type { ComponentProps } from 'react';
import { afterEach, expect, it, vi } from 'vitest';

import { Landing } from './landing';
import { SocialLoginButtons } from './social-login-buttons';

function mockLocation(search = '?reading=reading-1') {
  const assign = vi.fn<(url: string) => void>();
  const location = { assign, href: 'https://app.example/' + search, search };
  vi.stubGlobal('window', Object.create(window, { location: { value: location } }));
  return assign;
}

const router = { push: vi.fn(), replace: vi.fn(), back: vi.fn() };
let search = '';
vi.mock('next/navigation', () => ({
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(search),
}));

// next/link 는 앱 라우터 없이는 이동을 알리지 않으므로 같은 약속(onNavigate)만 흉내 낸다.
const navigate = vi.fn<(href: string) => void>();
vi.mock('next/link', () => ({
  default: ({ href, onNavigate, ...props }: ComponentProps<typeof Link>) => (
    <a
      {...props}
      href={String(href)}
      onClick={(event) => {
        event.preventDefault();
        let prevented = false;
        onNavigate?.({ preventDefault: () => (prevented = true) });
        if (!prevented) navigate(String(href));
      }}
    />
  ),
}));

afterEach(() => {
  search = '';
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

it('처음이면 정보 입력으로 연결하고, 계정이 있으면 로그인 시트를 연다', () => {
  render(<Landing />);
  expect(screen.getByRole('link', { name: '처음 왔어요' })).toHaveAttribute('href', '/onboarding');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '이미 계정이 있어요' }));
  expect(router.push).toHaveBeenCalledExactlyOnceWith('/?sheet=login');
});

it('인터넷이 끊기면 처음 왔어요를 눌러도 알리기만 하고 넘어가지 않는다', () => {
  const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  render(<Landing />);
  fireEvent.click(screen.getByRole('link', { name: '처음 왔어요' }));
  expect(screen.getByRole('status')).toHaveTextContent('인터넷 연결을 확인해주세요');
  expect(navigate).not.toHaveBeenCalled();

  online.mockReturnValue(true);
  fireEvent.click(screen.getByRole('link', { name: '처음 왔어요' }));
  expect(navigate).toHaveBeenCalledExactlyOnceWith('/onboarding');
});

it('로그인 시트의 카카오 로그인은 초안 없이 바로 시작한다', () => {
  const assign = mockLocation();
  search = 'sheet=login';
  render(<Landing />);
  expect(screen.getByRole('dialog', { name: '기존 계정으로 로그인하기' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '카카오로 시작하기' }));

  expect(assign).toHaveBeenCalledTimes(1);
  expect(assign).toHaveBeenCalledWith('/auth/kakao/login?entry=landing');
  expect(sessionStorage.getItem('kakao-oauth-state')).toBeNull();
});

it('소원을 저장하다 로그인할 때는 초안이 있어야 인증을 시작한다', () => {
  const assign = mockLocation();
  render(<SocialLoginButtons entry="wish" />);
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
  const button = screen.getByRole('button', { name: '카카오로 시작하기' });
  fireEvent.click(button);
  expect(screen.getByRole('alert')).toBeInTheDocument();
  expect(assign).not.toHaveBeenCalled();
  expect(sessionStorage.getItem('kakao-oauth-state')).toBeNull();

  sessionStorage.setItem('flow-draft', JSON.stringify({ requestKey: 'reading-1' }));
  fireEvent.click(button);
  expect(assign).toHaveBeenCalledTimes(1);
  expect(assign).toHaveBeenCalledWith('/auth/kakao/login?entry=wish');
});

it('소원을 저장하다 로그인에 실패하면 토스트로 알리고 주소에서 실패 표시만 지운다', async () => {
  const replace = vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});
  mockLocation('?reading=reading-1&loginError=1');
  render(<SocialLoginButtons entry="wish" />);
  expect(screen.getByRole('alert')).toHaveTextContent('로그인을 완료하지 못했어요');
  await waitFor(() => expect(replace).toHaveBeenCalled());
  expect(String(replace.mock.calls[0]?.[2])).toBe('https://app.example/?reading=reading-1');
});

it('시트에서는 실패한 계정의 이름을 알리고 시트는 열어 둔다', async () => {
  const replace = vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});
  mockLocation('?sheet=login&loginError=kakao');
  render(<SocialLoginButtons entry="landing" />);
  expect(screen.getByRole('alert')).toHaveTextContent(
    '카카오 로그인에 실패했어요. 다시 시도해주세요',
  );
  await waitFor(() => expect(replace).toHaveBeenCalled());
  expect(String(replace.mock.calls[0]?.[2])).toBe('https://app.example/?sheet=login');
});

it('인터넷이 끊기면 시트에서 로그인을 시작하지 않는다', () => {
  const assign = mockLocation();
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  render(<SocialLoginButtons entry="landing" />);
  fireEvent.click(screen.getByRole('button', { name: '카카오로 시작하기' }));
  expect(screen.getByRole('status')).toHaveTextContent('인터넷 연결을 확인해주세요');
  expect(assign).not.toHaveBeenCalled();
});

it('시트에는 연동 전인 계정도 보여주고, 누르면 준비 중이라고 알린다', () => {
  const assign = mockLocation();
  render(<SocialLoginButtons entry="onboarding" />);
  expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
    '네이버로 시작하기',
    '카카오로 시작하기',
    '애플로 시작하기',
  ]);
  for (const name of ['네이버', '애플']) {
    fireEvent.click(screen.getByRole('button', { name: `${name}로 시작하기` }));
    expect(screen.getByRole('status')).toHaveTextContent(`${name} 로그인은 준비 중이에요`);
  }
  expect(assign).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: '카카오로 시작하기' })).toBeEnabled();
});

it('소원을 저장하다 로그인할 때는 연동한 계정만 보여준다', () => {
  render(<SocialLoginButtons entry="wish" />);
  expect(screen.getAllByRole('button')).toHaveLength(1);
});
