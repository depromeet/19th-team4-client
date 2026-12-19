import type { ScreenNotice } from '@moun/api/server';

import { cn } from '@/shared/utils/cn';

type ResultNoticesProps = {
  notices?: ScreenNotice[] | null;
  /** 이 대상에 붙은 알림만 보여 준다. 없으면 남은 알림을 모두 보여 준다 */
  target?: string;
  excludeTargets?: string[];
  className?: string;
};

/** 사주 결과 알림. 라이브 `notices`의 `text`를 그대로 보여 준다 */
export function ResultNotices({ notices, target, excludeTargets, className }: ResultNoticesProps) {
  const items = (notices ?? []).filter((notice) => {
    if (target) return notice.target === target;
    return !excludeTargets?.includes(notice.target);
  });
  if (items.length === 0) return null;

  return (
    <ul className={cn('flex flex-col gap-2', className)}>
      {items.map((notice) => (
        <li key={`${notice.target}:${notice.text}`} className="text-body-sm text-label-alternative">
          {notice.text}
        </li>
      ))}
    </ul>
  );
}
