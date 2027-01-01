import { TodayFortuneShareButton } from '@/features/fortune/containers/today-fortune-share-button';
import { BackButton } from '@/shared/components/back-button';
import { ClientBoundary } from '@/shared/components/client-boundary';
import { ShellBloom } from '@/shared/components/layout/mobile-shell';
import { ScreenHeader } from '@/shared/components/layout/screen-header';

/** 상단 바는 로딩, 실패, 정상 상태가 같이 쓰도록 본문 경계 밖에 둔다. */
export default function Layout({ children }: LayoutProps<'/fortune/today'>) {
  return (
    <>
      <ShellBloom variant="peach-dark" />
      {/* 이 화면은 좌우 여백이 16px 이다 (Figma `32`) */}
      <div className="-mx-2 flex flex-1 flex-col">
        <div className="px-1">
          <ScreenHeader
            left={<BackButton fallback="/home" />}
            right={
              // 목 서버가 준비된 뒤에 조회하도록 경계 안에 둔다.
              <ClientBoundary fallback={null}>
                <TodayFortuneShareButton />
              </ClientBoundary>
            }
          />
        </div>
        {children}
      </div>
    </>
  );
}
