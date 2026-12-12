import { StoneContainer } from '@/features/stone/containers/stone-container';
import { ClientBoundary } from '@/shared/components/client-boundary';
import { StateMessage } from '@/shared/components/state-message';

export default function Page() {
  return (
    <ClientBoundary fallback={<StateMessage title="돌탑을 불러오고 있어요" />}>
      <StoneContainer page="foundation" />
    </ClientBoundary>
  );
}
