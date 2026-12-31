import * as m from 'motion/react-m';
import type { Ref } from 'react';

import { TITLE_REST } from '@/features/onboarding/utils/category-motion';
import { cn } from '@/shared/utils/cn';

type QuestionTitleProps = {
  children: string;
  description?: string;
  className?: string;
  /** 첫머리의 글자가 날아오는 중이면 그 글자와 놓일 자리. 자리만 비워 두고 나머지 문장을 띄운다 */
  incoming?: { lead: string; ref: Ref<HTMLSpanElement> };
};

/** 화면마다 하나씩 묻는 질문. 줄바꿈은 글자 그대로 보여준다 */
export function QuestionTitle({ children, description, className, incoming }: QuestionTitleProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <h1
        className="text-headline font-bold tracking-[-0.03em] whitespace-pre-line text-label-strong"
        // 문장을 조각으로 나눠 그리는 동안에도 한 문장으로 읽는다.
        aria-label={incoming && children.replace('\n', ' ')}
      >
        {incoming ? <IncomingTitle title={children} {...incoming} /> : children}
      </h1>
      {description && (
        <p className="text-body-lg tracking-[-0.02em] text-label-alternative">{description}</p>
      )}
    </div>
  );
}

function IncomingTitle({
  title,
  lead,
  ref,
}: { title: string } & NonNullable<QuestionTitleProps['incoming']>) {
  const [firstLine = '', ...otherLines] = title.slice(lead.length).split('\n');
  return (
    <>
      <span ref={ref} className="opacity-0">
        {lead}
      </span>
      {/* 첫 단어 뒤의 띄어쓰기까지 그대로 둔다 */}
      <m.span className="inline-block whitespace-pre" {...TITLE_REST}>
        {firstLine}
      </m.span>
      {otherLines.map((line) => (
        <m.span key={line} className="block" {...TITLE_REST}>
          {line}
        </m.span>
      ))}
    </>
  );
}
