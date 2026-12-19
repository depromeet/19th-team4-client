'use client';

import { useGetMyPageSuspense } from '@moun/api/server';
import type { Route } from 'next';

import { MenuGroup, MenuLinkRow } from '../components/menu-list';
import { ProfileSummary } from '../components/profile-summary';

export function ProfileContainer() {
  const {
    data: { data: myPage },
  } = useGetMyPageSuspense();
  if (!myPage) return <p role="status">내 정보를 불러오지 못했어요</p>;
  return (
    <>
      <ProfileSummary myPage={myPage} />
      {myPage.saju && (
        <MenuGroup title="내 사주">
          <MenuLinkRow label="내 사주 풀이 다시 보기" href={'/saju/me' as Route} />
          <MenuLinkRow label="사주 정보 수정" href="/my/profile" value="준비 중" />
        </MenuGroup>
      )}
    </>
  );
}
