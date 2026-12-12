'use client';

import {
  animate,
  domMax,
  LazyMotion,
  m,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import type { DailyMissionResponseElement, HomeResponse } from '@moun/api/server';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { MissionCard } from '@/features/stone/components/mission-card';
import { MissionError } from '@/features/stone/components/mission-error';
import { MissionSkeleton } from '@/features/stone/components/mission-skeleton';
import { TowerHaze } from '@/features/stone/components/tower-haze';
import { StoneStackingControls } from '@/features/stone/components/stone-stacking-controls';
import { FoundationScreen } from '@/features/stone/components/foundation-screen';
import { TowerHeader } from '@/features/stone/components/tower-header';
import { FloatingButton } from '@/shared/components/ui/floating-button';
import { Stone } from '@/shared/components/ui/stone';

type Screen = 'foundation' | 'stacking' | 'tower';

type StoneScreenProps = {
  page?: 'foundation' | 'home' | 'stacking';
  onMissionRequested?: (id: number | null) => void;
  onStacked?: () => void;
  previewCompletedInitially?: boolean;
  animateHeightInitially?: boolean;
  targetStoneId?: string | null;
  onFoundationPlaced?: () => void;
  home?: HomeResponse;
  previewName?: string;
  previewWish?: string;
  fortune?: string;
  missionElement?: DailyMissionResponseElement;
  stackStone?: (id: number) => Promise<void>;
  stackingPending?: boolean;
  homeState?: 'pending' | 'error';
  onHomeRetry?: () => void;
};

export function StoneScreen({
  page = 'foundation',
  onFoundationPlaced,
  onMissionRequested,
  onStacked,
  previewCompletedInitially = false,
  animateHeightInitially = false,
  targetStoneId = null,
  home,
  previewName,
  previewWish,
  fortune,
  missionElement,
  stackStone,
  stackingPending = false,
  homeState,
  onHomeRetry,
}: StoneScreenProps) {
  const receivedStone = home?.receivedStones.find(
    (stone) =>
      stone.type === (page === 'foundation' ? 'FOUNDATION' : 'MISSION') &&
      (page !== 'stacking' || targetStoneId === null || String(stone.id) === targetStoneId),
  );
  const [screen, setScreen] = useState<Screen>(() =>
    page === 'foundation' ? 'foundation' : page === 'stacking' ? 'stacking' : 'tower',
  );
  const [stones, setStones] = useState(() =>
    previewCompletedInitially ? ['소원을 새긴 주춧돌', '미션돌'] : ['소원을 새긴 주춧돌'],
  );
  const [previewCompleted, setPreviewCompleted] = useState(previewCompletedInitially);
  const [stackError, setStackError] = useState(false);
  const completedToday = home
    ? home.dailyMission.status === 'COMPLETED'
    : previewCompleted || previewCompletedInitially;
  const displayedStones = home
    ? home.stackedStones.map((stone) => (stone.type === 'FOUNDATION' ? '주춧돌' : '미션돌'))
    : homeState
      ? []
      : previewCompletedInitially && stones.length === 1
        ? [...stones, '미션돌']
        : stones;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [newStoneLanded, setNewStoneLanded] = useState(false);
  const reducedMotion = useReducedMotion();
  const height = useMotionValue(3);
  const roundedHeight = useTransform(height, (value) => Math.round(value));
  const settling = useRef(false);
  const towerRef = useRef<HTMLDivElement>(null);

  async function placeFoundation() {
    if (stackingPending) return;
    setStackError(false);
    if (home && receivedStone?.type === 'FOUNDATION') {
      if (!stackStone) return;
      try {
        await stackStone(receivedStone.id);
      } catch {
        setStackError(true);
        return;
      }
    }
    if (page === 'foundation' && onFoundationPlaced) onFoundationPlaced();
    else setScreen('tower');
  }

  function startMissionStacking() {
    if (onMissionRequested) onMissionRequested(home?.dailyMission.id ?? null);
    else setScreen('stacking');
  }

  async function addStone() {
    if (settling.current || stackingPending) return;
    if (home) {
      if (!receivedStone || !stackStone) return;
      settling.current = true;
      setStackError(false);
      try {
        await stackStone(receivedStone.id);
        if (onStacked) onStacked();
        else setScreen('tower');
      } catch {
        setStackError(true);
      } finally {
        settling.current = false;
      }
      return;
    }
    setPreviewCompleted(true);
    setStones((current) => [...current, '책상에 초록 물건 하나 두기']);
    if (onStacked) onStacked();
    else setScreen('tower');
  }

  useEffect(() => {
    if (screen !== 'tower' || homeState) return;
    const targetHeight = displayedStones.length * 3;
    if (!animateHeightInitially || reducedMotion) {
      height.set(targetHeight);
      return;
    }
    height.set(Math.max(0, displayedStones.length - 1) * 3);
    if (!newStoneLanded) return;
    const animation = animate(height, targetHeight, { duration: 0.6 });
    return () => animation.stop();
  }, [
    animateHeightInitially,
    displayedStones.length,
    height,
    homeState,
    newStoneLanded,
    reducedMotion,
    screen,
  ]);

  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [screen, displayedStones.length]);

  return (
    <LazyMotion features={domMax}>
      <main className="text-cream relative isolate flex h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-0 flex-none flex-col">
        {screen !== 'foundation' && <TowerHaze mode={screen} />}
        {screen === 'foundation' ? (
          <>
            <FoundationScreen
              previewName={previewName}
              element={
                home?.receivedStones.find((stone) => stone.type === 'FOUNDATION')?.element ??
                home?.stackedStones.find((stone) => stone.type === 'FOUNDATION')?.element
              }
              stackError={stackError}
              stackingPending={stackingPending}
              onPlace={() => void placeFoundation()}
            />
          </>
        ) : (
          <>
            <div
              className={`relative z-20 shrink-0 transition-opacity duration-300 ${isScrolled ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
            >
              <TowerHeader
                home={home}
                previewWish={previewWish}
                homeState={homeState}
                fortune={fortune}
              />
              {screen === 'tower' && (
                <m.div
                  className="-mx-1 mt-1.5"
                  initial={animateHeightInitially && !reducedMotion ? { opacity: 0, y: 8 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.15, ease: 'easeOut' }}
                >
                  {homeState === 'pending' ? (
                    <MissionSkeleton />
                  ) : homeState === 'error' ? (
                    <MissionError onRetry={() => onHomeRetry?.()} />
                  ) : (
                    <MissionCard
                      completed={completedToday}
                      title={home?.dailyMission.name}
                      element={missionElement}
                      onComplete={startMissionStacking}
                    />
                  )}
                </m.div>
              )}
            </div>
            <div
              className={
                screen === 'tower'
                  ? 'relative mx-auto mt-[65px] min-h-0 w-full max-w-[320px] flex-1'
                  : 'relative mx-auto mt-24 min-h-0 w-full max-w-[320px] flex-1'
              }
            >
              <div
                ref={scrollRef}
                className={
                  screen === 'tower'
                    ? 'absolute -top-[293px] right-0 bottom-0 left-0 [scrollbar-width:none] overflow-y-auto overscroll-contain [&::-webkit-scrollbar]:hidden'
                    : 'h-full [scrollbar-width:none] overflow-y-auto overscroll-contain [&::-webkit-scrollbar]:hidden'
                }
                onScroll={(event) => setIsScrolled(event.currentTarget.scrollTop > 0)}
                aria-label="돌탑"
                tabIndex={0}
              >
                <div
                  className={
                    screen === 'tower'
                      ? 'flex min-h-full flex-col items-center justify-end pt-[341px] pb-[154px]'
                      : 'flex min-h-full flex-col items-center justify-end pt-12 pb-[178px]'
                  }
                >
                  {screen === 'tower' && (
                    <p
                      className={`text-cream/50 text-body-sm ${animateHeightInitially && !reducedMotion ? 'mb-[32px]' : 'mb-5'}`}
                      style={{ visibility: !homeState ? 'visible' : 'hidden' }}
                    >
                      <m.span>{roundedHeight}</m.span>cm
                    </p>
                  )}
                  <m.div
                    ref={towerRef}
                    className="flex flex-col-reverse items-center"
                    initial={
                      screen === 'tower' && animateHeightInitially && !reducedMotion
                        ? { y: -24 }
                        : false
                    }
                    animate={{ y: 0 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  >
                    {displayedStones.map((_, index) => (
                      <m.div
                        key={index}
                        data-stone-graphic
                        role="img"
                        aria-label={`${index + 1}번째 돌`}
                        initial={
                          screen === 'tower' &&
                          animateHeightInitially &&
                          !reducedMotion &&
                          index === displayedStones.length - 1
                            ? { opacity: 0, y: -12 }
                            : false
                        }
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ y: { duration: 0.6 }, opacity: { duration: 0.2 } }}
                        onAnimationComplete={() => {
                          if (
                            screen === 'tower' &&
                            animateHeightInitially &&
                            index === displayedStones.length - 1
                          )
                            setNewStoneLanded(true);
                        }}
                        className="relative -mt-3 block w-[124px] drop-shadow-[0_0_20px_rgba(87,216,255,0.55)]"
                      >
                        <Stone variant={index === 0 ? 'foundation' : 'mission'} />
                      </m.div>
                    ))}
                  </m.div>
                </div>
              </div>
              {screen === 'tower' && (
                <div aria-hidden className="absolute -top-[293px] right-0 left-0 z-10 h-[293px]" />
              )}
            </div>
            {screen === 'stacking' && (
              <StoneStackingControls
                towerRef={towerRef}
                home={Boolean(home)}
                receivedStone={Boolean(receivedStone)}
                stackingPending={stackingPending}
                stackError={stackError}
                reducedMotion={reducedMotion}
                onStack={addStone}
              />
            )}
            {screen === 'tower' && isScrolled && (
              <FloatingButton
                icon="arrow-up"
                onClick={() =>
                  scrollRef.current?.scrollTo({
                    top: 0,
                    behavior: reducedMotion ? 'auto' : 'smooth',
                  })
                }
                className="absolute right-0 bottom-8 z-40 backdrop-blur-[10px]"
                aria-label="돌탑 맨 위로 이동"
              />
            )}
            <FloatingButton
              icon="stack"
              aria-label="돌탑 보기"
              onClick={() => setScreen('tower')}
              className="absolute bottom-8 left-0 z-40 backdrop-blur-[10px]"
            />
          </>
        )}
      </main>
    </LazyMotion>
  );
}
