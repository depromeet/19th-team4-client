import { Skeleton } from '@/shared/components/ui/skeleton';

export function MissionSkeleton() {
  return (
    <div role="status" aria-label="개운법을 불러오는 중">
      <Skeleton variant="mission" />
    </div>
  );
}
