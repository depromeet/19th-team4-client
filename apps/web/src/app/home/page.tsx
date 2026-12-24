import { MilestoneContainer } from '@/features/milestone/containers/milestone-container';
import { StoneContainer } from '@/features/stone/containers/stone-container';
import { StoneScreen } from '@/features/stone/containers/stone-screen';
import { ClientBoundary } from '@/shared/components/client-boundary';

export default function Page() {
  // 새로고침해도 전체 화면 문구 없이 홈 로딩 화면이 바로 보이게 한다.
  return (
    <ClientBoundary fallback={<StoneScreen page="home" homeState="pending" fortunePending />}>
      <StoneContainer page="home" />
      <MilestoneContainer />
    </ClientBoundary>
  );
}
