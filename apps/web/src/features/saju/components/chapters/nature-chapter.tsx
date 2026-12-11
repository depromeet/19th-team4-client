import type { SajuResultNature } from '@moun/api';

import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/utils/cn';

import { BulletList } from '../bullet-list';
import { Chapter, ChapterLabel, ChapterTitle } from '../chapter';

type NatureChapterProps = { id: string; name: string; nature: SajuResultNature };

export function NatureChapter({ id, name, nature }: NatureChapterProps) {
  const coreIndex = nature.traits.length - 1;
  return (
    <Chapter id={id} label="타고난 나">
      <ChapterTitle>{nature.title}</ChapterTitle>
      <p className="text-body-lg text-label-normal">{nature.description}</p>

      <Card className="p-2">
        <ul>
          {nature.traits.map((trait, index) => {
            // 마지막 특징이 '그래서 힘들었던' 이유와 이어진다.
            const core = index === coreIndex;
            return (
              <li
                key={trait}
                className={cn(
                  'flex items-center gap-3 rounded-16 px-3 py-3.5 text-body-lg',
                  core && 'bg-surface-card-strong font-semibold',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'size-[5px] shrink-0 rounded-full',
                    core ? 'bg-label-normal' : 'bg-accent-cyan',
                  )}
                />
                <span className="flex-1">{trait}</span>
                {core && (
                  <span className="shrink-0 text-caption font-semibold text-label-normal">
                    {nature.hardship.title}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
      <p className="text-body-lg text-label-normal">{nature.hardship.description}</p>

      <div className="flex flex-col gap-3 py-1.5">
        <ChapterLabel>{name}님의 중심 기운</ChapterLabel>
        <h3 className="text-title-lg">{nature.dayMaster.name}</h3>
        <p className="text-body-lg text-label-normal">{nature.dayMaster.description}</p>
      </div>

      <Card className="flex p-[22px]">
        <div className="flex flex-1 flex-col gap-3.5">
          <ChapterLabel as="h4">강해요</ChapterLabel>
          <BulletList items={nature.strengths} dot="accent" spacing="loose" />
        </div>
        <div aria-hidden className="mx-[22px] w-px bg-line-normal" />
        <div className="flex flex-1 flex-col gap-3.5">
          <ChapterLabel as="h4">약해요</ChapterLabel>
          <BulletList items={nature.weaknesses} dot="muted" spacing="loose" />
        </div>
      </Card>

      <ChapterLabel>다른 사람 눈에 비친 {name}님</ChapterLabel>
      <blockquote className="flex flex-col gap-3 border-l-2 border-accent-cyan/80 py-1.5 pl-4">
        <p className="text-title-md whitespace-pre-line">“{nature.othersView.quote}”</p>
        <p className="text-body-md text-label-alternative">{nature.othersView.description}</p>
      </blockquote>
    </Chapter>
  );
}
