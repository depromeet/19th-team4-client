import type { SajuAnalysisRequestConcernCategory } from '@moun/api/server';

import { Card } from '@/shared/components/ui/card';
import { Switch } from '@/shared/components/ui/switch';
import type { NotificationChoice } from '@/shared/stores/flow-draft';

/** '오늘의 {분야} 운세'의 분야 이름 (CAREER는 Figma 문구대로 '취준') */
const CONCERN_NAMES: Record<SajuAnalysisRequestConcernCategory, string> = {
  CAREER: '취준',
  LOVE: '연애',
  WEALTH: '재물',
  STUDY: '학업',
  HEALTH: '건강',
  RELATIONSHIP: '인간관계',
};

type NotificationGuideProps = {
  concernCategory?: SajuAnalysisRequestConcernCategory;
  value: NotificationChoice;
  onChange: (value: NotificationChoice) => void;
};

/** 하루 두 번 보내는 알림 안내와 수신 여부 선택 (문구는 Figma 10 기준) */
export function NotificationGuide({ concernCategory, value, onChange }: NotificationGuideProps) {
  const concern = concernCategory ? `${CONCERN_NAMES[concernCategory]} ` : '';
  const rows = [
    {
      key: 'morningFortune',
      title: '아침 운세',
      description: `오전 9:00 · 오늘의 ${concern}운세와 미션`,
    },
    { key: 'eveningRecord', title: '저녁 기록', description: '오후 9:00 · 오늘의 실천 남기기' },
  ] as const;
  return (
    <div className="flex flex-col gap-[30px]">
      <p className="text-body-sm text-label-assistive">
        알림 시간은 언제든 설정에서 바꿀 수 있어요
      </p>
      <Card className="flex flex-col divide-y divide-line-normal py-1.5 pr-4 pl-5">
        {rows.map(({ key, title, description }) => (
          <div key={key} className="flex items-center justify-between gap-3 py-4">
            <div className="flex flex-col gap-1">
              <p className="text-title-sm">{title}</p>
              <p className="text-body-sm text-label-alternative">{description}</p>
            </div>
            <Switch
              aria-label={title}
              checked={value[key]}
              onCheckedChange={(checked) => onChange({ ...value, [key]: checked })}
            />
          </div>
        ))}
      </Card>
    </div>
  );
}
