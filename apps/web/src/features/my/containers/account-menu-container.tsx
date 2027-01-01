'use client';

import { MenuGroup, MenuLinkRow } from '../components/menu-list';

// 받는 주소는 이용약관의 문의처와 같다.
const INQUIRY_HREF =
  `mailto:mounsaju@gmail.com?subject=${encodeURIComponent('[모운] 문의')}` as const;

export function AccountMenuContainer() {
  return (
    <MenuGroup title="계정 · 고객지원">
      <MenuLinkRow label="문의하기" href={INQUIRY_HREF} />
      <MenuLinkRow label="약관 및 정책" href="/my/policy" />
    </MenuGroup>
  );
}
