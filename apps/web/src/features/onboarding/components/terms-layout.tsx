import type { Route } from 'next';

import { BackButton } from '@/shared/components/back-button';
import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { ScreenHeader } from '@/shared/components/layout/screen-header';

type TermsLayoutProps = {
  title: string;
  /** 돌아갈 기록이 없을 때 갈 곳 */
  fallback: Route;
  /** 하단 고정 버튼 */
  action: React.ReactNode;
  children: React.ReactNode;
};

/** 약관·정책 문서 화면의 틀: 제목, 본문, 하단 버튼 */
export function TermsLayout({ title, fallback, action, children }: TermsLayoutProps) {
  return (
    <div className="flex flex-1 flex-col">
      <ScreenHeader
        left={<BackButton fallback={fallback} />}
        right={<span className="block size-11" />}
      >
        <h1 className="text-center text-title-md text-label-strong">{title}</h1>
      </ScreenHeader>

      <div className="flex flex-col gap-8 pt-5 pb-10 text-body-md wrap-break-word text-label-normal">
        {children}
      </div>

      <BottomActions>{action}</BottomActions>
    </div>
  );
}
