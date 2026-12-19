import { FoundationSkeleton } from '@/features/stone/components/foundation-screen';
import { FoundationContainer } from '@/features/stone/containers/foundation-container';
import { ClientBoundary } from '@/shared/components/client-boundary';

export default function Page() {
  return (
    <ClientBoundary fallback={<FoundationSkeleton />}>
      <FoundationContainer />
    </ClientBoundary>
  );
}
