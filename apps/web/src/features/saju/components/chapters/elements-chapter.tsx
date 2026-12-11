import type { Element, SajuResultElements } from '@moun/api';
import Image from 'next/image';

import { Card } from '@/shared/components/ui/card';
import { ELEMENT_NAME, withParticle } from '@/shared/utils/element';

import lock from '../../assets/lock.svg';
import { BulletList } from '../bullet-list';
import { Chapter, ChapterLabel, ChapterTitle } from '../chapter';
import { ElementBars } from '../element-bars';
import { InfoRows } from '../info-rows';

type ElementsChapterProps = { id: string; elements: SajuResultElements; lacking: Element };

/** 소원을 빌기 전(remedies 가 null)에는 실제 값 대신 자리표시 문구를 흐리게 보여준다. */
const LOCKED_REMEDIES = {
  color: '어울리는 색 작은 소품',
  time: '기운이 오르는 시간',
  action: '오늘 해볼 한 가지',
};

export function ElementsChapter({ id, elements, lacking }: ElementsChapterProps) {
  const name = ELEMENT_NAME[lacking];
  const remedies = elements.remedies ?? LOCKED_REMEDIES;
  const locked = elements.remedies === null;
  return (
    <Chapter id={id} label="부족한 기운">
      <ChapterTitle>{elements.title}</ChapterTitle>
      <p className="text-body-lg text-label-normal">{elements.description}</p>
      <Card className="p-5">
        <ElementBars counts={elements.counts} lacking={lacking} />
      </Card>
      <p className="text-body-lg text-label-normal">{elements.note}</p>

      <ChapterLabel>{withParticle(name, '이', '가')} 비어 있으면 이런 일이 생겨요</ChapterLabel>
      <BulletList items={elements.effects} dot="cream" spacing="tight" />

      <Card className="flex flex-col gap-3.5 p-5">
        <ChapterLabel as="h4">{withParticle(name, '을', '를')} 채우는 법</ChapterLabel>
        <div
          aria-hidden={locked}
          className={locked ? 'pointer-events-none blur-[2.6px] select-none' : undefined}
        >
          <InfoRows
            rows={[
              { label: '색', value: remedies.color },
              { label: '시간', value: remedies.time },
              { label: '행동', value: remedies.action },
            ]}
          />
        </div>
        {locked && (
          <p className="mt-0.5 flex items-center gap-2 rounded-16 bg-surface-card px-3.5 py-3 text-body-sm text-label-normal">
            <Image src={lock} alt="" width={12} height={15} />
            소원을 빌면, 미션으로 매일 하나씩 알려드려요
          </p>
        )}
      </Card>
    </Chapter>
  );
}
