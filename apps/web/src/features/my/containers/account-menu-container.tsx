'use client';

import { MenuGroup, MenuLinkRow } from '../components/menu-list';

export function AccountMenuContainer() {
  return (
    <MenuGroup title="계정 · 고객지원">
      <MenuLinkRow label="로그인 정보" href="/my/account" />
      <MenuLinkRow label="공지사항" href="/my/notices" />
      <MenuLinkRow label="문의하기" href="/my/inquiry" />
      <MenuLinkRow label="약관 및 정책" href="/my/policy" />
    </MenuGroup>
  );
}
