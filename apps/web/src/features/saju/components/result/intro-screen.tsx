import type { CSSProperties, RefObject } from 'react';

import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/utils/cn';

import type { ResultView } from '../../utils/result-view';
import type { LoadedStone } from '../../utils/stone-images';
import styles from './result.module.css';
import { StoneImage } from './stone-image';

const STONE_WIDTH = 225;

type IntroScreenProps = {
  view: ResultView['intro'];
  stone: LoadedStone;
  stoneRef: RefObject<HTMLDivElement | null>;
  /** 돌이 이어서 떨어지므로 이 화면의 돌은 바로 숨긴다. */
  leaving: boolean;
  /** 로딩에서 이어질 때 이미 지난 시간(초) */
  elapsed: number;
  onStart: () => void;
};

/** 11-1 나의 돌 */
export function IntroScreen({
  view,
  stone,
  stoneRef,
  leaving,
  elapsed,
  onStart,
}: IntroScreenProps) {
  const appearAt = (seconds: number) =>
    ({ '--delay': `${(seconds - elapsed).toFixed(2)}s` }) as CSSProperties;
  return (
    <section
      aria-label="나의 돌"
      inert={leaving}
      data-leaving={leaving || undefined}
      className={styles.intro}
    >
      <p
        className={cn(styles.body, styles.introText, 'text-label-alternative')}
        style={appearAt(1.4)}
      >
        {view.eyebrow}
      </p>
      <h1
        className={cn(styles.introText, 'mt-1.5 text-display whitespace-pre-line')}
        style={appearAt(1.5)}
      >
        {view.title}
      </h1>
      <div className="grid flex-1 place-items-center pt-10">
        <div
          ref={stoneRef}
          className={cn(styles.introStone, leaving && 'invisible')}
          style={{ '--stone-delay': `${(0.55 - elapsed).toFixed(2)}s` } as CSSProperties}
        >
          <StoneImage stone={stone} width={STONE_WIDTH} />
        </div>
      </div>
      <p className={cn(styles.body, styles.introText)} style={appearAt(1.9)}>
        {view.sentence}
      </p>
      <div
        className={cn(styles.introText, 'absolute inset-x-4 bottom-(--cta-bottom)')}
        style={appearAt(2.05)}
      >
        <Button onClick={onStart}>내 사주 풀이 보기</Button>
      </div>
    </section>
  );
}
