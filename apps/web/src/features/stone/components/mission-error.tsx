import { MissionCard } from '@/shared/components/ui/mission-card';

export function MissionError({ onRetry }: { onRetry: () => void }) {
  return <MissionCard state="error" title="개운법을 불러오지 못했어요" onAction={onRetry} />;
}
