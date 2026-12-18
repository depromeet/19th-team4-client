import type { BasicCard } from '@moun/api/server';

import { Card } from '@/shared/components/ui/card';

import { ChapterLabel, ChapterPage, ChapterTitle } from '../chapter';

export function BasicChapter({ card, name }: { card: BasicCard; name?: string }) {
  return (
    <>
      <ChapterPage label="타고난 나">
        <ChapterTitle>타고난 성향</ChapterTitle>
        <p className="text-body-lg">{card.personality}</p>
        <Card className="flex flex-col gap-1.5 p-5">
          <ChapterLabel as="h4">잘하는 것</ChapterLabel>
          <p className="mb-2 text-body-md">{card.strength}</p>
          <ChapterLabel as="h4">아쉬운 것</ChapterLabel>
          <p className="text-body-md">{card.challenge}</p>
          {card.weakness && <p className="text-body-md">{card.weakness}</p>}
        </Card>
      </ChapterPage>
      <ChapterPage>
        <ChapterLabel>다른 사람 눈에 비친 {name ? `${name}님` : '나'}</ChapterLabel>
        <blockquote className="border-l-2 border-accent-normal/80 py-1.5 pl-4 text-body-lg">
          {card.impression}
        </blockquote>
      </ChapterPage>
    </>
  );
}
