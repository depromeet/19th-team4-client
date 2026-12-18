import { TodayFortuneHeader } from '@/features/fortune/containers/today-fortune-header';

/** 상단 바는 로딩, 실패, 정상 상태가 같이 쓰도록 본문 경계 밖에 둔다. */
export default function Layout({ children }: LayoutProps<'/fortune/today'>) {
  return (
    <>
      <TodayFortuneHeader />
      {children}
    </>
  );
}
