import type { TodayFortune } from '@/features/fortune/types';

const STAT_ITEMS = [
  { key: 'good', label: '오늘 좋아요', dotSrc: '/images/fortune/dot-good.svg' },
  { key: 'caution', label: '오늘 조심해요', dotSrc: '/images/fortune/dot-caution.svg' },
  { key: 'lucky', label: '지니면 좋아요', dotSrc: '/images/fortune/dot-lucky.svg' },
] as const;

type FortuneStatsProps = {
  stats: TodayFortune['stats'];
};

/** 오늘 좋아요 · 조심해요 · 지니면 좋아요 카드 (Figma `Stats`) */
export function FortuneStats({ stats }: FortuneStatsProps) {
  return (
    <dl className="flex flex-col gap-2">
      {STAT_ITEMS.map(({ key, label, dotSrc }) => (
        <div
          key={key}
          className="flex items-center gap-3 rounded-2xl bg-background-card px-4 py-3.5 text-body-sm font-medium"
        >
          <dt className="flex shrink-0 items-center gap-2 text-label-alternative">
            {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG */}
            <img src={dotSrc} alt="" aria-hidden width={6} height={6} className="size-1.5" />
            <span className="w-[84px]">{label}</span>
          </dt>
          <dd className="min-w-0 flex-1 text-label-strong">{stats[key]}</dd>
        </div>
      ))}
    </dl>
  );
}
