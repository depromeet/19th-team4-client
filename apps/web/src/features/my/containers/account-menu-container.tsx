'use client';

import { useGetMyPage } from '@moun/api/server';

import { MenuGroup, MenuLinkRow } from '../components/menu-list';

const PROVIDER = { KAKAO: '카카오', NAVER: '네이버', APPLE: '애플' } as const;

export function AccountMenuContainer() {
  // MSW가 준비되기 전에는 요청하지 않고 프로필 캐시만 읽는다.
  const provider = useGetMyPage({ query: { enabled: false } }).data?.data?.account?.provider;
  return (
    <MenuGroup title="계정 · 고객지원">
      <MenuLinkRow
        label="로그인 정보"
        href="/my/account"
        value={provider ? `${PROVIDER[provider]} (준비 중)` : '준비 중'}
      />
      <MenuLinkRow label="공지사항" href="/my/notices" value="준비 중" />
      <MenuLinkRow label="문의하기" href="/my/inquiry" value="준비 중" />
      <MenuLinkRow label="약관 및 정책" href="/my/policy" value="준비 중" />
    </MenuGroup>
  );
}
