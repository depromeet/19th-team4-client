import { Fragment } from 'react';

import { cn } from '@/shared/utils/cn';

import type { Line } from '../../utils/result-view';
import styles from './result.module.css';

/** 이보다 짧은 형광펜은 줄 사이에서 끊지 않는다. */
const UNBROKEN_LENGTH = 14;

const words = (text: string) => text.split(/(\s+)/).filter(Boolean);
const countWords = (text: string) => words(text).filter((word) => word.trim()).length;

/** 단어마다 --i 로 순서를 매겨 차례로 나타나게 한다. */
function Words({ text, className, from = 0 }: { text: string; className?: string; from?: number }) {
  let index = from;
  return words(text).map((word, i) =>
    word.trim() ? (
      <span key={i} className={className} style={{ '--i': index++ }}>
        {word}
      </span>
    ) : (
      word
    ),
  );
}

export function CardTitle({ eyebrow, children }: { eyebrow?: string; children: string }) {
  return (
    <hgroup className="flex flex-col gap-2">
      {eyebrow && <p className="text-body-sm text-label-alternative">{eyebrow}</p>}
      <h2 className="text-headline whitespace-pre-line">
        <Words text={children} className={styles.word} />
      </h2>
    </hgroup>
  );
}

type CardLinesProps = {
  lines: readonly Line[];
  /** 말하듯 단어가 켜지는 화면 */
  spoken?: boolean;
  /** 형광펜을 칠하기 시작하는 시간(초). 문장마다 다르면 배열로 준다. */
  highlightAt?: number | readonly number[];
  className?: string;
};

export function CardLines({ lines, spoken, highlightAt, className }: CardLinesProps) {
  // 화면 전체에서 몇 번째 단어인지 세어 앞 문장이 끝난 뒤 이어서 켠다.
  let spokenWords = 0;
  return (
    <div
      className={cn('flex flex-col gap-2 text-title-sm font-medium text-label-normal', className)}
    >
      {lines.map(({ text, highlight }, i) => {
        const at = highlight ? text.indexOf(highlight) : -1;
        const parts =
          highlight && at >= 0
            ? [text.slice(0, at), highlight, text.slice(at + highlight.length)]
            : [text];
        const delay = typeof highlightAt === 'number' ? highlightAt : highlightAt?.[i];
        return (
          <p
            key={i}
            className={cn('text-pretty whitespace-pre-line', !spoken && styles.line)}
            style={{ '--i': i }}
          >
            {parts.map((part, j) => {
              const from = spokenWords;
              if (spoken) spokenWords += countWords(part);
              const content = spoken ? (
                <Words text={part} className={styles.spoken} from={from} />
              ) : (
                part
              );
              if (j !== 1) return <Fragment key={j}>{content}</Fragment>;
              const start = spoken ? 0.6 + 0.075 * (spokenWords - 1) : delay;
              return (
                <mark
                  key={j}
                  className={cn(
                    styles.highlight,
                    part.length <= UNBROKEN_LENGTH && 'whitespace-nowrap',
                  )}
                  style={start === undefined ? undefined : { '--highlight-delay': `${start}s` }}
                >
                  {content}
                </mark>
              );
            })}
          </p>
        );
      })}
    </div>
  );
}
