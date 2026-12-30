'use client';

import { useReducedMotion } from 'motion/react';
import type { Route } from 'next';
import { type ReactNode, type RefObject, useId, useLayoutEffect, useRef, useState } from 'react';

import { ButtonLink } from '@/shared/components/ui/button';
import { IconButton, IconLink } from '@/shared/components/ui/icon-button';
import { Toast } from '@/shared/components/ui/toast';
import { WISH_TRANSITION } from '@/shared/components/wish-transition';
import { useToast } from '@/shared/hooks/use-toast';
import { cn } from '@/shared/utils/cn';

import { useCardPager } from '../hooks/use-card-pager';
import { useBackdrop } from '../hooks/use-backdrop';
import { readingScene } from '../utils/backdrop';
import { CARD_KEYS, type CardKey } from '../utils/cards';
import type { ResultView } from '../utils/result-view';
import type { LoadedStones } from '../utils/stone-images';
import { ChangesCard } from './result/cards/changes-card';
import { EnergyCard } from './result/cards/energy-card';
import { FitCard } from './result/cards/fit-card';
import { ImpressionCard } from './result/cards/impression-card';
import { KeywordCard } from './result/cards/keyword-card';
import { OverviewCard } from './result/cards/overview-card';
import { PastMonthsCard } from './result/cards/past-months-card';
import { RemedyCard } from './result/cards/remedy-card';
import { StoryCard } from './result/cards/story-card';
import { TopThreeCard } from './result/cards/top-three-card';
import { WishCard } from './result/cards/wish-card';
import { ContentsMenu } from './result/contents-menu';
import { IntroScreen } from './result/intro-screen';
import { ResultCard } from './result/result-card';
import styles from './result/result.module.css';
import { type StoneStart, StoneStage } from './result/stone-stage';

/** 분석을 마친 사람, 마이페이지에서 다시 보는 사람, 공유받은 사람 */
export type ResultViewer = 'owner' | 'revisit' | 'shared';

type SajuResultViewProps = {
  view: ResultView;
  stones: LoadedStones;
  viewer: ResultViewer;
  wishHref: Route;
};

const LAST = CARD_KEYS.length - 1;

/** 11 사주 결과. 첫 화면에서 시작해 한 장씩 넘겨 본다. */
export function SajuResultView({ view, stones, viewer, wishHref }: SajuResultViewProps) {
  const still = useReducedMotion() ?? false;
  const backdrop = useBackdrop();
  const stageRef = useRef<HTMLDivElement>(null);
  const introStoneRef = useRef<HTMLDivElement>(null);
  const towerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const [reading, setReading] = useState(false);
  const [start, setStart] = useState<StoneStart | null>(null);
  const [elapsed] = useState(() => backdrop?.introElapsed() ?? 0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [remedyPicks, setRemedyPicks] = useState(0);
  const { toast, showToast } = useToast();

  const { position, index, goTo } = useCardPager(stageRef, {
    count: CARD_KEYS.length,
    enabled: reading && !menuOpen,
    still,
  });
  const card = CARD_KEYS[index]!;
  const chapters = chaptersOf(view);
  const chapter = chapters[card];

  useLayoutEffect(() => {
    if (!backdrop) return;
    if (!reading) return backdrop.showIntro(view.tones.dayMaster);
    backdrop.show(
      readingScene(
        position,
        CARD_KEYS.map((key) => view.tones[key]),
        backdrop.params,
      ),
    );
  }, [backdrop, position, reading, view]);

  const startReading = () => {
    const rect = introStoneRef.current!.getBoundingClientRect();
    const stage = stageRef.current!.getBoundingClientRect();
    setStart({
      centerX: rect.left + rect.width / 2 - stage.left,
      centerY: rect.top + rect.height / 2 - stage.top,
      width: introStoneRef.current!.offsetWidth,
    });
    setReading(true);
  };

  const share = async () => {
    // 결과 주소는 이 기기에서만 열리므로 서비스 주소를 보낸다.
    const url = location.origin;
    if (navigator.share) {
      try {
        return await navigator.share({ title: '모운 사주 풀이', url });
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast('링크를 복사했어요', 'default');
    } catch {
      showToast('공유할 수 없어요. 다시 시도해주세요', 'error');
    }
  };

  const contents: Record<CardKey, ReactNode> = {
    overview: <OverviewCard view={view.overview} />,
    pastMonths: <PastMonthsCard view={view.pastMonths} />,
    pastEnergy: <EnergyCard view={view.pastEnergy} name={view.name} spoken />,
    keyword: (
      <KeywordCard
        view={view.keyword}
        labels={view.labels}
        active={reading && card === 'keyword'}
        still={still}
      />
    ),
    targetEnergy: <EnergyCard view={view.targetEnergy} name={view.name} />,
    changes: <ChangesCard view={view.changes} />,
    topThree: <TopThreeCard view={view.topThree} />,
    fit: <FitCard view={view.fit} />,
    dayMaster: <StoryCard view={view.dayMaster} />,
    impression: <ImpressionCard view={view.impression} />,
    neededEnergy: <StoryCard view={view.neededEnergy} />,
    remedy: (
      <RemedyCard
        view={view.remedy}
        active={reading && card === 'remedy'}
        still={still}
        onPick={() => setRemedyPicks((count) => count + 1)}
      />
    ),
    wish: (
      <WishCard
        view={view.wish}
        towerRef={towerRef}
        action={<WishAction viewer={viewer} href={wishHref} />}
      />
    ),
  };

  // 11-1-1, 11-14-1: 다시 보는 사람은 첫 화면과 마지막 화면에서 닫을 수 있다.
  const closable = viewer === 'revisit' && (!reading || index === LAST);
  const shareButton = <IconButton icon="share" aria-label="공유하기" onClick={share} />;

  return (
    <div
      data-result
      className={cn(styles.stage, 'fixed inset-0 flex justify-center overflow-hidden')}
    >
      <div
        ref={stageRef}
        className={cn('relative isolate w-full max-w-120', reading && 'touch-none select-none')}
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !menuOpen) return;
          setMenuOpen(false);
          menuButtonRef.current?.focus();
        }}
      >
        {/* 첫 화면에서 미리 그려 두어야 넘어올 때 등장 동작이 처음부터 나온다. */}
        <div inert={!reading || menuOpen} className={cn(!reading && 'opacity-0')}>
          {CARD_KEYS.map((key, i) => (
            <ResultCard
              key={key}
              index={i}
              label={chapters[key]}
              active={reading && index === i}
              position={position}
              tone={view.tones[key]}
              className={key === 'wish' ? styles.wish : undefined}
            >
              {contents[key]}
            </ResultCard>
          ))}
        </div>
        {/* 마지막 화면의 자리를 재야 하므로 화면들 다음에 두고, 그리는 순서만 뒤로 보낸다. */}
        {reading && (
          <StoneStage
            stones={stones}
            position={position}
            card={card}
            remedyPicks={remedyPicks}
            start={start}
            still={still}
            towerRef={towerRef}
          />
        )}
        <IntroScreen
          view={view.intro}
          stone={stones.mine}
          stoneRef={introStoneRef}
          leaving={reading}
          elapsed={elapsed}
          onStart={startReading}
        />
        {reading && (
          <ContentsMenu
            id={menuId}
            chapters={[...new Set(Object.values(chapters))]}
            current={chapter}
            open={menuOpen}
            onSelect={(selected) => {
              goTo(
                CARD_KEYS.findIndex((key) => chapters[key] === selected),
                { instant: true },
              );
              setMenuOpen(false);
              menuButtonRef.current?.focus();
            }}
          />
        )}
        <header className="absolute inset-x-4 top-(--safe-top) z-20 flex h-14 items-center justify-between">
          <div className="size-11">{closable && !menuOpen && shareButton}</div>
          {reading && (
            <ChapterButton
              ref={menuButtonRef}
              controls={menuId}
              open={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {chapter}
            </ChapterButton>
          )}
          <div className="size-11">
            {closable
              ? !menuOpen && <IconLink icon="close" href="/my" aria-label="결과 닫기" />
              : reading && !menuOpen && shareButton}
          </div>
        </header>
        {reading && index < LAST && !menuOpen && (
          <button
            type="button"
            aria-label="다음"
            onClick={() => goTo(index + 1)}
            className={cn(
              styles.chrome,
              'absolute bottom-(--nav-bottom) left-1/2 z-5 -translate-x-1/2 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus motion-safe:active:scale-95',
            )}
          >
            <span
              className={cn(
                styles.nudge,
                'grid size-11 place-items-center rounded-full bg-background-card-strong backdrop-blur-glass',
              )}
            >
              <svg aria-hidden viewBox="0 0 24 24" className="size-6">
                <path
                  d="m4 8 8 8 8-8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>
        )}
        {reading && (
          <p role="status" className="sr-only">
            {`${CARD_KEYS.length}장 중 ${index + 1}번째, ${chapter}`}
          </p>
        )}
        {toast && (
          <div className="absolute inset-x-4 top-[calc(var(--safe-top)+64px)] z-30">
            <Toast variant={toast.variant}>{toast.message}</Toast>
          </div>
        )}
      </div>
    </div>
  );
}

function chaptersOf({ labels, concern }: ResultView): Record<CardKey, string> {
  return {
    overview: '한눈에 보기',
    pastMonths: labels.past,
    pastEnergy: labels.past,
    keyword: labels.target,
    targetEnergy: labels.target,
    changes: labels.target,
    topThree: concern,
    fit: concern,
    dayMaster: '나에 대한 해석',
    impression: '나에 대한 해석',
    neededEnergy: '나의 기운',
    remedy: '개운법',
    wish: '소원',
  };
}

function WishAction({ viewer, href }: { viewer: ResultViewer; href: Route }) {
  if (viewer === 'revisit') return <ButtonLink href="/">홈으로 가기</ButtonLink>;
  if (viewer === 'shared') return <ButtonLink href="/">내 사주도 보러 가기</ButtonLink>;
  return (
    <ButtonLink href={href} transitionTypes={[WISH_TRANSITION]}>
      내 돌탑 쌓으러 가기
    </ButtonLink>
  );
}

function ChapterButton({
  ref,
  controls,
  open,
  onClick,
  children,
}: {
  ref: RefObject<HTMLButtonElement | null>;
  controls: string;
  open: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      ref={ref}
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onClick}
      className={cn(
        styles.chrome,
        'flex min-h-11 min-w-0 cursor-pointer items-center gap-[7px] rounded-12 px-3 text-title-sm focus-visible:outline-2 focus-visible:outline-line-focus',
      )}
    >
      {children}
      <svg
        aria-hidden
        viewBox="0 0 12 12"
        className={cn('size-3 shrink-0 motion-safe:transition-[rotate]', open && 'rotate-180')}
      >
        <path
          d="m2 4 4 4 4-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
