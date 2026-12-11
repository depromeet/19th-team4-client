import type { WishSuggestion } from '@moun/api';
import type { Route } from 'next';
import * as m from 'motion/react-m';
import Image from 'next/image';
import Link from 'next/link';
import { useId } from 'react';

import { cn } from '@/shared/utils/cn';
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

const OPTION_CLASS =
  'flex h-14 w-full items-center justify-between gap-2 rounded-16 pr-4 pl-5 text-left text-body-lg transition-colors';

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
            <m.label
              key={suggestion.id}
              {...riseIn(index)}
              className={cn(
                OPTION_CLASS,
                'relative has-focus-visible:ring-2 has-focus-visible:ring-accent-cyan',
                selected
                  ? 'bg-surface-selected text-label-inverse'
                  : 'bg-surface-card active:bg-surface-card-strong',
              )}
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
            </m.label>
          );
        })}
      </fieldset>
      <m.div {...riseIn(suggestions.length)}>
        <Link
          href={customHref}
          aria-current={customSelected ? 'true' : undefined}
          className={cn(
            OPTION_CLASS,
            customSelected
              ? 'bg-surface-selected text-label-inverse'
              : 'bg-surface-card text-label-assistive',
          )}
        >
          {customWish ?? '직접 입력하기'}
          {customSelected && <span className="sr-only">(고른 소원, 눌러서 고치기)</span>}
          <Image src={customSelected ? check : plus} alt="" width={20} height={20} />
        </Link>
      </m.div>
    </div>
  );
}
