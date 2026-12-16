import { FoundationContainer } from '@/features/stone/containers/foundation-container';
import { ClientBoundary } from '@/shared/components/client-boundary';
import { StateMessage } from '@/shared/components/state-message';

export default function Page() {
  // 로그인 직후 문구가 바뀌지 않게 초기화 중 문구와 같게 둔다.
  return (
    <ClientBoundary fallback={<StateMessage title="주춧돌을 만들고 있어요" />}>
      <FoundationContainer />
    </ClientBoundary>
  );
}
