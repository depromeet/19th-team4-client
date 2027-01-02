'use client';

import { useGetMyPage } from '@moun/api/server';

import { MenuGroup, MenuLinkRow } from '../components/menu-list';

export function AccountMenuContainer() {
  const { data: provider } = useGetMyPage({
    query: { enabled: false, select: (response) => response.data?.provider },
  });

  return (
    <MenuGroup title="계정 · 고객지원">
      <MenuLinkRow
        label="로그인 정보"
        href="/my/account"
        value={provider === 'KAKAO' ? '카카오' : undefined}
      />
      <MenuLinkRow label="공지사항" href="/my/notices" />
      <MenuLinkRow label="문의하기" href="/my/inquiry" />
      <MenuLinkRow label="약관 및 정책" href="/my/policy" />
    </MenuGroup>
  );
}
