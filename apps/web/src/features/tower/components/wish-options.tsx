import type { Route } from 'next';
import * as m from 'motion/react-m';
import Link from 'next/link';
import { type ReactNode, useId } from 'react';

import { ListOption } from '@/shared/components/ui/list-option';
import { riseIn } from '@/shared/utils/motion';

type WishOptionsProps = {
  label: string;
  suggestions: readonly string[];
  selectedContent: string | null;
  onSelect: (content: string) => void;
  /** 직접 입력한 소원. 있으면 '직접 입력하기' 자리에 보여주고 선택된 상태로 둔다. */
  customWish: string | null;
  customHref: Route;
  /** 추천을 불러오지 못했을 때 목록 자리에 띄울 배너 */
  notice?: ReactNode;
};

/** 추천 소원 중 하나를 고르거나(라디오) 직접 입력하러 가는 목록 */
export function WishOptions({
  label,
  suggestions,
  selectedContent,
  onSelect,
  customWish,
  customHref,
  notice,
}: WishOptionsProps) {
  const name = useId();
  const customSelected = selectedContent === null && customWish !== null;
  return (
    <div className="flex flex-col gap-2.5">
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-body-sm text-label-alternative">{label}</legend>
        {notice}
        {suggestions.map((content, index) => {
          const selected = content === selectedContent;
          return (
            <ListOption
              key={content}
              render={<m.label {...riseIn(index)} />}
              selected={selected}
              className="relative h-14 has-focus-visible:ring-2 has-focus-visible:ring-accent-normal"
            >
              <input
                type="radio"
                name={name}
                value={content}
                checked={selected}
                onChange={() => onSelect(content)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              {content}
            </ListOption>
          );
        })}
      </fieldset>
      <m.div {...riseIn(suggestions.length)}>
        <ListOption
          render={<Link href={customHref} aria-current={customSelected || undefined} />}
          selected={customSelected}
          input
          className="h-14"
        >
          {customWish ?? '직접 입력하기'}
          {customSelected && <span className="sr-only">(고른 소원, 눌러서 고치기)</span>}
        </ListOption>
      </m.div>
    </div>
  );
}
