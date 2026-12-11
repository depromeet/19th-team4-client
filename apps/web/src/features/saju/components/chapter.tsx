import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

type ChapterProps = {
  id: string;
  /** 상단에 고정되는 장 이름 (예: 지난 한 해) */
  label: string;
  children: ReactNode;
};

export function Chapter({ id, label, children }: ChapterProps) {
  return (
    <section id={id} data-section aria-labelledby={`${id}-label`}>
      <h2
        id={`${id}-label`}
        className="sticky top-0 z-10 -mx-6 bg-common-black/55 px-6 pt-[calc(env(safe-area-inset-top)+1rem)] pb-2.5 text-body-sm text-label-alternative backdrop-blur-[24px]"
      >
        {label}
      </h2>
      <div className="flex flex-col gap-5 pt-6 pb-36">{children}</div>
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
