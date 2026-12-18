import { type ReactNode, useId } from 'react';

import { cn } from '@/shared/utils/cn';

type ChapterPageProps = {
  id?: string;
  /** 페이지 맨 위의 장 이름 (예: 지난 한 해). Figma 에서 이름이 없는 페이지도 있다. */
  label?: string;
  /** 이 페이지에서는 소원 빌러 가기 바를 숨긴다. (Ch5) */
  hideBar?: boolean;
  children: ReactNode;
};

/** 결과의 한 페이지. 장마다 두 페이지씩 화면 한 장 높이로 이어진다. (Figma 360:2761) */
export function ChapterPage({ id, label, hideBar, children }: ChapterPageProps) {
  const labelId = useId();
  return (
    <section
      id={id}
      data-section={hideBar ? 'hide-bar' : ''}
      aria-labelledby={label && labelId}
      className="flex min-h-screen-safe flex-col gap-5 pt-22 pb-36"
    >
      {label && (
        <h2 id={labelId} className="text-body-sm text-label-alternative">
          {label}
        </h2>
      )}
      {children}
    </section>
  );
}

export function ChapterTitle({ children }: { children: ReactNode }) {
  return <h3 className="text-headline text-balance whitespace-pre-line">{children}</h3>;
}

/** 장 안의 작은 소제목 (Body-sm, label-alternative) */
export function ChapterLabel({
  as: Tag = 'p',
  className,
  children,
}: {
  as?: 'p' | 'h4';
  className?: string;
  children: ReactNode;
}) {
  return <Tag className={cn('text-body-sm text-label-alternative', className)}>{children}</Tag>;
}
