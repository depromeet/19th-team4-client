'use client';

import { useGetMyPage } from '@moun/api/server';

import { MenuGroup, MenuLinkRow } from '../components/menu-list';

const PROVIDER = { KAKAO: '카카오', NAVER: '네이버', APPLE: '애플' } as const;

export function AccountMenuContainer() {
  // 프로필이 불러온 /me 캐시를 읽기만 한다. 이 영역은 API 준비(MSW)를 기다리지 않아 직접 요청하면 404 가 캐시된다.
  const provider = useGetMyPage({ query: { enabled: false } }).data?.data?.account?.provider;
  return (
    <MenuGroup title="계정 · 고객지원">
      <MenuLinkRow label="로그인 정보" href="/my/account" value={provider && PROVIDER[provider]} />
      <MenuLinkRow label="공지사항" href="/my/notices" />
      <MenuLinkRow label="문의하기" href="/my/inquiry" />
      <MenuLinkRow label="약관 및 정책" href="/my/policy" />
    </MenuGroup>
  );
}
