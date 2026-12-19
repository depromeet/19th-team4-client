'use client';

import {
  animate,
  AnimatePresence,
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
import { TowerHeader } from '@/features/stone/components/tower-header';
import { TowerStone } from '@/features/stone/components/tower-stone';
import { StoneRecordContainer } from '@/features/stone/containers/stone-record-container';
import { useStoneSelection } from '@/features/stone/hooks/use-stone-selection';
import { STONE_OVERLAP } from '@/features/stone/utils/landing';
import { FloatingButton } from '@/shared/components/ui/floating-button';

import styles from './stone-screen.module.css';

type Screen = 'stacking' | 'tower';

type StoneScreenProps = {
  page?: 'home' | 'stacking';
  onMissionRequested?: (id: number | null) => void;
  onStacked?: () => void;
  previewCompletedInitially?: boolean;
  animateHeightInitially?: boolean;
  targetStoneId?: string | null;
  home?: HomeResponse;
  previewWish?: string;
  fortune?: string;
  fortunePending?: boolean;
  missionElement?: DailyMissionResponseElement;
  stackStone?: (id: number) => Promise<void>;
  stackingPending?: boolean;
  homeState?: 'pending' | 'error';
  onHomeRetry?: () => void;
};

export function StoneScreen({
  page = 'home',
  onMissionRequested,
  onStacked,
  previewCompletedInitially = false,
  animateHeightInitially = false,
  targetStoneId = null,
  home,
  previewWish,
  fortune,
  fortunePending,
  missionElement,
  stackStone,
  stackingPending = false,
  homeState,
  onHomeRetry,
}: StoneScreenProps) {
  const receivedStone = home?.receivedStones.find(
    (stone) =>
      stone.type === 'MISSION' &&
      (page !== 'stacking' || targetStoneId === null || String(stone.id) === targetStoneId),
  );
  const [screen, setScreen] = useState<Screen>(() => (page === 'stacking' ? 'stacking' : 'tower'));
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

  const stackedStones = page === 'home' ? home?.stackedStones : undefined;
  const { screenRef, selected, select } = useStoneSelection(towerRef, scrollRef, stackedStones);
  const recordOpen = Boolean(selected);
  const recordId = selected && `stone-record-${selected.id}`;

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
      <main
        ref={screenRef}
        className={`${styles.screen} relative isolate flex h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-0 flex-none flex-col`}
      >
        {screen === 'tower' && <div aria-hidden className={styles.background} />}
        <TowerHaze mode={screen} />
        <div
          inert={isScrolled}
          className={`relative z-50 shrink-0 transition-opacity duration-300 ${isScrolled ? 'opacity-0' : 'opacity-100'} ${recordOpen ? 'pointer-events-none' : ''}`}
        >
          <TowerHeader
            home={home}
            previewWish={previewWish}
            homeState={homeState}
            fortune={fortune}
            fortunePending={fortunePending}
            recordOpen={recordOpen}
          />
          {screen === 'tower' && (
            <m.div
              inert={recordOpen}
              className="-mx-2 mt-2.5"
              initial={animateHeightInitially && !reducedMotion ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: recordOpen ? 0 : 1, y: 0 }}
              transition={
                animateHeightInitially && !newStoneLanded && !recordOpen
                  ? { duration: 0.4, delay: 0.15, ease: 'easeOut' }
                  : { duration: reducedMotion ? 0 : 0.2, ease: [0.25, 0.1, 0.25, 1] }
              }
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
              ? 'relative mx-auto min-h-0 w-full max-w-[320px] flex-1'
              : 'relative mx-auto mt-24 min-h-0 w-full max-w-[320px] flex-1'
          }
        >
          <div
            ref={scrollRef}
            style={recordOpen ? { overflowY: 'hidden' } : undefined}
            className={
              screen === 'tower'
                ? 'absolute -top-[228px] right-0 bottom-0 left-0 [scrollbar-width:none] overflow-y-auto overscroll-contain [&::-webkit-scrollbar]:hidden'
                : 'h-full [scrollbar-width:none] overflow-y-auto overscroll-contain [&::-webkit-scrollbar]:hidden'
            }
            onScroll={(event) => setIsScrolled(event.currentTarget.scrollTop > 0)}
            aria-label="돌탑"
            tabIndex={recordOpen ? -1 : 0}
          >
            <div
              className={
                screen === 'tower'
                  ? `${styles.towerContent} flex min-h-full flex-col items-center justify-end`
                  : 'flex min-h-full flex-col items-center justify-end pt-12 pb-[calc(178px-env(safe-area-inset-bottom))]'
              }
            >
              {screen === 'tower' && (
                <p
                  className={`text-body-sm text-label-alternative [@media(max-height:640px)]:mb-2 ${animateHeightInitially && !reducedMotion ? 'mb-[32px]' : 'mb-5'}`}
                  style={{ visibility: !homeState && !recordOpen ? 'visible' : 'hidden' }}
                >
                  <m.span>{roundedHeight}</m.span>cm
                </p>
              )}
              <m.div
                ref={towerRef}
                data-open={recordOpen}
                className={`${styles.tower} relative flex shrink-0 flex-col-reverse items-center`}
                initial={
                  screen === 'tower' && animateHeightInitially && !reducedMotion
                    ? { y: -24 }
                    : false
                }
                animate={{ y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              >
                {stackedStones?.length ? <div aria-hidden className={styles.shadow} /> : null}
                {displayedStones.map((_, index) => {
                  const stone = stackedStones?.[index];
                  const active = stone !== undefined && selected?.id === stone.id;
                  return (
                    <div
                      key={stone?.id ?? index}
                      className={styles.slot}
                      // 첫 돌은 주춧돌이고 나머지는 미션돌이다.
                      data-mission={index > 0}
                      style={{
                        marginBottom:
                          index === 0 ? 0 : -STONE_OVERLAP[index === 1 ? 'FOUNDATION' : 'MISSION'],
                      }}
                      data-selected={active}
                    >
                      <m.div
                        data-stone-graphic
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
                        className={`${styles.stone} relative`}
                      >
                        <div role="img" aria-label={`${index + 1}번째 돌`}>
                          <TowerStone
                            foundation={
                              home ? home.stackedStones[index]?.type === 'FOUNDATION' : index === 0
                            }
                          />
                        </div>
                        {stone?.type === 'MISSION' && stone.status === 'STACKED' && (
                          <button
                            type="button"
                            aria-label={`${index + 1}번째 돌 기록`}
                            aria-expanded={active}
                            aria-controls={active ? recordId : undefined}
                            disabled={recordOpen && !active}
                            className="absolute inset-0 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-line-focus"
                            onClick={() => select(active ? null : stone.id)}
                          />
                        )}
                      </m.div>
                    </div>
                  );
                })}
              </m.div>
            </div>
          </div>
          {screen === 'tower' && !isScrolled && (
            <div aria-hidden className="absolute -top-[228px] right-0 left-0 z-10 h-[228px]" />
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
            disabled={recordOpen}
            icon="arrow-up"
            onClick={() =>
              scrollRef.current?.scrollTo({
                top: 0,
                behavior: reducedMotion ? 'auto' : 'smooth',
              })
            }
            className="absolute right-0 bottom-8 z-40"
            aria-label="돌탑 맨 위로 이동"
          />
        )}
        <FloatingButton
          disabled={recordOpen}
          icon="stack"
          aria-label="돌탑 보기"
          onClick={() => setScreen('tower')}
          className="absolute bottom-[max(2rem,calc(54px-env(safe-area-inset-bottom)))] -left-2 z-40"
        />
        {stackedStones && (
          <button
            type="button"
            aria-label="돌 기록 닫기"
            aria-hidden={!recordOpen}
            disabled={!recordOpen}
            className={`fixed inset-0 z-[45] bg-background-dim motion-safe:transition-opacity motion-safe:duration-300 motion-safe:ease-[ease] ${recordOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            onClick={() => select(null)}
          />
        )}
        <AnimatePresence>
          {selected && recordId && (
            <StoneRecordContainer key={selected.id} stoneId={selected.id} recordId={recordId} />
          )}
        </AnimatePresence>
      </main>
    </LazyMotion>
  );
}
