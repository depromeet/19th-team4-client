import { Card } from '@/shared/components/ui/card';
import { Switch } from '@/shared/components/ui/switch';
import type { NotificationChoice } from '@/shared/stores/flow-draft';

const ROWS = [
  { key: 'morningFortune', title: '아침 운세', description: '오전 9:00 · 오늘의 운세와 미션' },
  { key: 'eveningRecord', title: '저녁 기록', description: '오후 9:00 · 오늘의 실천 남기기' },
] as const;

type NotificationGuideProps = {
  value: NotificationChoice;
  onChange: (value: NotificationChoice) => void;
};

/** 하루 두 번 보내는 알림 안내와 수신 여부 선택 (문구는 Figma 10 기준) */
export function NotificationGuide({ value, onChange }: NotificationGuideProps) {
  return (
    <div className="flex flex-col gap-[22px]">
      <p className="text-body-sm text-label-assistive">
        알림 시간은 언제든 설정에서 바꿀 수 있어요
      </p>
      <Card className="flex flex-col divide-y divide-line-normal py-1.5 pr-4 pl-5">
        {ROWS.map(({ key, title, description }) => (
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
