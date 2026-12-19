import type { DailyMissionResponseElement } from '@moun/api/server';

import { MissionCard as SharedMissionCard } from '@/shared/components/ui/mission-card';
import { ELEMENT_HANJA } from '@/shared/utils/element';

type MissionCardProps = {
  completed: boolean;
  title?: string;
  element?: DailyMissionResponseElement;
  onComplete: () => void;
};

export function MissionCard({ completed, onComplete, title, element }: MissionCardProps) {
  return (
    <SharedMissionCard
      state={completed ? 'locked' : 'default'}
      label={completed ? '내일의 개운 법' : '오늘의 개운 법'}
      title={completed ? '자정에 열려요' : (title ?? '책상에 초록 물건 하나 두기')}
      badge={
        element ? (
          <span className="text-sm leading-5 font-semibold">{ELEMENT_HANJA[element]}</span>
        ) : undefined
      }
      onAction={completed ? undefined : onComplete}
    />
  );
}
