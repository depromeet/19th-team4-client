import { StoneContainer } from '@/features/stone/containers/stone-container';
import { StoneScreen } from '@/features/stone/containers/stone-screen';
import { ClientBoundary } from '@/shared/components/client-boundary';

export default function Page() {
  return (
    <ClientBoundary fallback={<StoneScreen page="stacking" homeState="pending" fortunePending />}>
      <StoneContainer page="stacking" />
    </ClientBoundary>
  );
}
