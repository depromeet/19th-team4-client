import type { Route } from 'next';

import { BackButton } from '@/shared/components/back-button';
import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { ScreenHeader } from '@/shared/components/layout/screen-header';

type TermsLayoutProps = {
  title: string;
  fallback: Route;
  /** 바닥 버튼. 보기만 하는 화면에는 넣지 않는다 */
  action?: React.ReactNode;
  children: React.ReactNode;
};

export function TermsLayout({ title, fallback, action, children }: TermsLayoutProps) {
  return (
    <main className="flex flex-1 flex-col">
      <ScreenHeader
        className="-mx-2"
        left={<BackButton fallback={fallback} />}
        right={<span className="block size-11" />}
      >
        <h1 className="text-center text-title-md text-label-strong">{title}</h1>
      </ScreenHeader>

      <div className="flex flex-col gap-8 pt-5 pb-10 text-body-md wrap-break-word text-label-normal">
        {children}
      </div>

      {action && (
        <BottomActions>
          <div className="relative flex flex-col gap-2">
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-x-6 -top-6 -bottom-[max(env(safe-area-inset-bottom),1rem)] -z-10 bg-linear-to-t from-background-normal from-80% to-transparent"
            />
            {action}
          </div>
        </BottomActions>
      )}
    </main>
  );
}
