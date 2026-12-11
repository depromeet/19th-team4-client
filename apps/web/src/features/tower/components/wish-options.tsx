import type { WishSuggestion } from '@moun/api';
import type { Route } from 'next';
import * as m from 'motion/react-m';
import Image from 'next/image';
import Link from 'next/link';
import { useId } from 'react';

import { ListOption } from '@/shared/components/ui/list-option';
import { riseIn } from '@/shared/utils/motion';

import check from '../assets/check.svg';
import plus from '../assets/plus.svg';

type WishOptionsProps = {
  label: string;
  suggestions: readonly WishSuggestion[];
  /** 고른 추천 소원 id. 직접 입력했으면 null */
  selectedId: string | null;
  onSelect: (suggestion: WishSuggestion) => void;
  /** 직접 입력한 소원. 있으면 '직접 입력하기' 자리에 보여주고 선택된 상태로 둔다. */
  customWish: string | null;
  customHref: Route;
};

/** 추천 소원 중 하나를 고르거나(라디오) 직접 입력하러 가는 목록 */
export function WishOptions({
  label,
  suggestions,
  selectedId,
  onSelect,
  customWish,
  customHref,
}: WishOptionsProps) {
  const name = useId();
  const customSelected = selectedId === null && customWish !== null;
  return (
    <div className="flex flex-col gap-2.5">
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-3 text-body-sm text-label-alternative">{label}</legend>
        {suggestions.map((suggestion, index) => {
          const selected = suggestion.id === selectedId;
          return (
            <ListOption
              key={suggestion.id}
              render={<m.label {...riseIn(index)} />}
              selected={selected}
              className="relative h-14 justify-between has-focus-visible:ring-2 has-focus-visible:ring-accent-cyan"
            >
              <input
                type="radio"
                name={name}
                value={suggestion.id}
                checked={selected}
                onChange={() => onSelect(suggestion)}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              {suggestion.text}
              <Image src={selected ? check : plus} alt="" width={20} height={20} />
            </ListOption>
          );
        })}
      </fieldset>
      <m.div {...riseIn(suggestions.length)}>
        <ListOption
          render={<Link href={customHref} aria-current={customSelected || undefined} />}
          selected={customSelected}
          input
          className="h-14 justify-between"
        >
          {customWish ?? '직접 입력하기'}
          {customSelected && <span className="sr-only">(고른 소원, 눌러서 고치기)</span>}
          <Image src={customSelected ? check : plus} alt="" width={20} height={20} />
        </ListOption>
      </m.div>
    </div>
  );
}
