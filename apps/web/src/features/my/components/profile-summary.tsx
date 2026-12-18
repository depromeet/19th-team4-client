import type { MyPageResponse } from '@moun/api/server';
import Link from 'next/link';

import { birthLine } from '../utils/profile';

export function ProfileSummary({
  myPage: { saju, stackedStoneCount, fulfilledWishCount, longestStreakDays },
}: {
  myPage: MyPageResponse;
}) {
  const stats = [
    { label: '쌓은 돌', value: `${stackedStoneCount}개` },
    { label: '이룬 소원', value: `${fulfilledWishCount}개` },
    { label: '연속 기록', value: `${longestStreakDays}일` },
  ];
  return (
    <>
      <section aria-label="프로필" className="flex items-center gap-4">
        {saju ? (
          <>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="text-[1.375rem]/[1.875rem] font-bold tracking-[-0.02em]">{saju.name}</p>
              {saju.gemstoneName && (
                <p className="text-body-md font-medium text-label-alternative">
                  {saju.gemstoneName}
                </p>
              )}
              <p className="text-body-sm font-normal text-label-alternative">{birthLine(saju)}</p>
            </div>
            <Link
              href="/my/profile"
              aria-label="사주 정보 수정"
              className="shrink-0 rounded-full border border-line-strong px-3 py-[7px] text-body-sm"
            >
              수정
            </Link>
          </>
        ) : (
          <p className="text-body-md text-label-alternative">아직 사주 정보가 없어요</p>
        )}
      </section>
      <dl className="flex rounded-16 bg-background-card-strong px-2 py-4">
        {stats.map(({ label, value }) => (
          <div key={label} className="flex flex-1 flex-col-reverse items-center gap-0.5">
            <dt className="text-caption text-label-alternative">{label}</dt>
            <dd className="text-title-lg">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
