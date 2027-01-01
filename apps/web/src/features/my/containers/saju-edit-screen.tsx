import { BackButton } from '@/shared/components/back-button';
import { ClientBoundary } from '@/shared/components/client-boundary';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { Skeleton } from '@/shared/components/ui/skeleton';

import { SajuEditContainer } from './saju-edit-container';

/** 22-1 사주 정보 수정. 입력칸만 스크롤되고 저장 버튼과 키패드는 바닥에 붙는다. */
export function SajuEditScreen() {
  return (
    <main className="flex h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] flex-col">
      <ScreenHeader
        className="-mx-2"
        left={<BackButton fallback="/my" />}
        right={<div className="size-11" />}
      >
        <h1 className="text-center text-title-md">사주 정보 수정</h1>
      </ScreenHeader>
      <ClientBoundary
        fallback={
          <div
            aria-busy
            aria-label="내 정보를 불러오는 중"
            className="-mx-2 flex flex-col gap-10 pt-6"
          >
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton
                key={index}
                className="h-21 max-w-none rounded-16 bg-background-card-strong"
              />
            ))}
          </div>
        }
      >
        <SajuEditContainer />
      </ClientBoundary>
    </main>
  );
}
