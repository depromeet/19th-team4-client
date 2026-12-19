import type { BasicCard, CalculationResultDayMaster } from '@moun/api/server';

import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/utils/cn';

import { BulletList } from '../bullet-list';
import { ChapterLabel, ChapterPage, ChapterTitle } from '../chapter';

/** 일간 이름 (천간 + 오행) */
const DAY_MASTER_NAME: Record<CalculationResultDayMaster, string> = {
  GAP: '갑목',
  EUL: '을목',
  BYEONG: '병화',
  JEONG: '정화',
  MU: '무토',
  GI: '기토',
  GYEONG: '경금',
  SIN: '신금',
  IM: '임수',
  GYE: '계수',
};

type BasicChapterProps = {
  card: BasicCard;
  dayMaster: CalculationResultDayMaster;
  name?: string;
};

export function BasicChapter({ card, dayMaster, name }: BasicChapterProps) {
  const who = name ? `${name}님` : '나';
  return (
    <>
      <ChapterPage label="타고난 나">
        <ChapterTitle>{card.title}</ChapterTitle>
        <p className="text-body-lg">{card.personality}</p>
        <Card className="p-2">
          <ul>
            {card.traits.map(({ text, isCore }) => (
              <li
                key={text}
                className={cn(
                  'flex items-center gap-3 rounded-16 px-3 py-3.5 text-body-lg',
                  isCore && 'bg-background-card-strong',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'size-[5px] shrink-0 rounded-full',
                    isCore ? 'bg-label-strong' : 'bg-accent-normal',
                  )}
                />
                <span className="flex-1">{text}</span>
                {isCore && <span className="text-caption">그래서 힘들었어요</span>}
              </li>
            ))}
          </ul>
        </Card>
        <p className="text-body-lg">{card.traitsConclusion}</p>
      </ChapterPage>
      <ChapterPage>
        <div className="flex flex-col gap-3 py-1.5">
          <ChapterLabel>{who}의 중심 기운</ChapterLabel>
          <h3 className="text-title-lg">{DAY_MASTER_NAME[dayMaster]}</h3>
          <p className="text-body-lg">{card.dayMasterDescription}</p>
        </div>
        <Card className="flex gap-[22px] p-[22px]">
          <div className="flex flex-1 flex-col gap-3.5">
            <ChapterLabel as="h4">강해요</ChapterLabel>
            <BulletList items={card.strengths} dot="accent" spacing="loose" />
          </div>
          <div aria-hidden className="w-px bg-line-normal" />
          <div className="flex flex-1 flex-col gap-3.5">
            <ChapterLabel as="h4">약해요</ChapterLabel>
            <BulletList items={card.weaknesses} dot="muted" spacing="loose" />
          </div>
        </Card>
        <ChapterLabel>다른 사람 눈에 비친 {who}</ChapterLabel>
        <blockquote className="flex flex-col gap-3 border-l-2 border-accent-normal py-1.5 pl-4">
          <p className="text-title-md">“{card.impression}”</p>
          <p className="text-body-md text-label-alternative">{card.impressionNote}</p>
        </blockquote>
      </ChapterPage>
    </>
  );
}
