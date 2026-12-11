'use client';

import { useGetMeSuspense } from '@moun/api';

import { MenuGroup, MenuLinkRow } from '../components/menu-list';
import { ProfileSummary } from '../components/profile-summary';

export function ProfileContainer() {
  const { data: me } = useGetMeSuspense();
  return (
    <>
      <ProfileSummary me={me} />
      <MenuGroup title="내 사주">
        {me.latestReadingId && (
          <MenuLinkRow
            label="내 사주 풀이 다시 보기"
            href={`/saju/${encodeURIComponent(me.latestReadingId)}`}
          />
        )}
        <MenuLinkRow label="사주 정보 수정" href="/my/profile" />
      </MenuGroup>
    </>
  );
}
