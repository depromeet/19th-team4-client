'use client';

import type { DailyMissionResponseElement, HomeResponse } from '@moun/api/server';
import { onlineManager } from '@tanstack/react-query';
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
import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react';

import { MissionCard } from '@/features/stone/components/mission-card';
import { MissionError } from '@/features/stone/components/mission-error';
import { MissionSkeleton } from '@/features/stone/components/mission-skeleton';
import { StoneStackingControls } from '@/features/stone/components/stone-stacking-controls';
import { TowerHeader } from '@/features/stone/components/tower-header';
import { TowerStone } from '@/features/stone/components/tower-stone';
import { StoneRecordContainer } from '@/features/stone/containers/stone-record-container';
import { useStoneSelection } from '@/features/stone/hooks/use-stone-selection';
import { STONE_OVERLAP } from '@/features/stone/utils/landing';
import { FloatingButton } from '@/shared/components/ui/floating-button';
import { Toast } from '@/shared/components/ui/toast';
import { useOnlineStatus } from '@/shared/hooks/use-online-status';
import { cn } from '@/shared/utils/cn';

import styles from './stone-screen.module.css';

type StoneScreenProps = {
  page?: 'home' | 'stacking';
  onOpenMission?: () => void;
  onCompleteMission?: () => void;
  missionPending?: boolean;
  scroller?: RefObject<HTMLDivElement | null>;
  leavingForLift?: boolean;
  missionError?: string;
  onStacked?: () => void;
  animateHeightInitially?: boolean;
  receivedStoneId?: number;
  home?: HomeResponse;
  fortune?: string;
  /** 운세 응답의 날짜 ('YYYY-MM-DD') */
  fortuneDate?: string;
  fortunePending?: boolean;
  missionElement?: DailyMissionResponseElement;
  stackStone?: (id: number) => Promise<void>;
  stackingPending?: boolean;
  homeState?: 'pending' | 'error';
  missionState?: 'error';
  onRetry?: () => void;
};

export function StoneScreen({
  page = 'home',
  onOpenMission,
  onCompleteMission,
  missionPending,
  scroller,
  leavingForLift = false,
  missionError,
  onStacked,
  animateHeightInitially = false,
  receivedStoneId,
  home,
  fortune,
  fortuneDate,
  fortunePending,
  missionElement,
  stackStone,
  stackingPending = false,
  homeState,
  missionState,
  onRetry,
}: StoneScreenProps) {
  const stacking = page === 'stacking';
  const [stackError, setStackError] = useState(false);
  const completedToday = home?.dailyMission.status === 'COMPLETED' && !leavingForLift;
  const stoneCount = home?.stackedStones.length ?? 0;
  const localScrollRef = useRef<HTMLDivElement>(null);
  const scrollRef = scroller ?? localScrollRef;
  const [scrollable, setScrollable] = useState(false);
  const observeScrollable = useCallback((content: HTMLDivElement | null) => {
    const scroller = content?.parentElement;
    if (!content || !scroller) return;
    const observer = new ResizeObserver(() =>
      setScrollable(scroller.scrollHeight > scroller.clientHeight),
    );
    observer.observe(scroller);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);
  const online = useOnlineStatus();
  const reducedMotion = useReducedMotion();
  const landing = animateHeightInitially && !homeState && !reducedMotion;
  const targetHeight = stoneCount * 3;
  const initialHeight = landing ? Math.max(0, targetHeight - 3) : targetHeight;
  const height = useMotionValue(initialHeight);
  const roundedHeight = useTransform(height, (value) => Math.round(value));
  const towerRef = useRef<HTMLDivElement>(null);

  const stackedStones = page === 'home' ? home?.stackedStones : undefined;
  const { screenRef, selected, select } = useStoneSelection(towerRef, scrollRef, stackedStones);
  const recordOpen = Boolean(selected);
  const recordId = selected && `stone-record-${selected.id}`;

  async function addStone() {
    // 안착 애니메이션 도중 연결이 끊길 수 있다.
    if (stackingPending || !onlineManager.isOnline()) return false;
    if (receivedStoneId === undefined || !stackStone) return false;
    setStackError(false);
    try {
      await stackStone(receivedStoneId);
    } catch {
      setStackError(true);
      return false;
    }
    onStacked?.();
    return true;
  }

  useLayoutEffect(() => {
    height.set(initialHeight);
    if (!landing) return;
    const animation = animate(height, targetHeight, { delay: 0.32, duration: 0.45 });
    return () => animation.stop();
  }, [height, initialHeight, landing, targetHeight]);

  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [stacking, stoneCount, scrollRef]);
  const cardState = homeState ?? missionState;
  const hideCard = recordOpen || leavingForLift;
  const hideHeight = stacking || hideCard || !!homeState;

  return (
    <LazyMotion features={domMax}>
      <main
        ref={screenRef}
        inert={leavingForLift}
        className={cn(
          styles.screen,
          'relative isolate flex h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-0 flex-none flex-col',
        )}
      >
        <div aria-hidden className={styles.background} />
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-[calc(var(--tower-bottom)-8px)] left-1/2 -z-10 h-90 w-75 -translate-x-1/2 rounded-full bg-accent-normal opacity-12 blur-[35px]"
        />
        {/* 고정 헤더 아래로 돌탑만 스크롤한다. */}
        <div className={cn('absolute inset-x-0 top-0 z-50', recordOpen && 'pointer-events-none')}>
          {scrollable && (
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-x-6 top-[calc(-1*env(safe-area-inset-top))] -bottom-4 -z-10 bg-linear-to-b from-background-normal from-[calc(100%-63px)] to-transparent"
            />
          )}
          <TowerHeader
            home={home}
            homeState={homeState}
            fortune={fortune}
            fortuneDate={fortuneDate}
            fortunePending={fortunePending}
            recordOpen={recordOpen}
          />
          {!stacking && (
            <m.div
              inert={hideCard}
              className="-mx-2 mt-2.5"
              initial={landing ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: hideCard ? 0 : 1, y: 0 }}
              transition={
                landing && !hideCard
                  ? { duration: 0.4, delay: 0.15, ease: 'easeOut' }
                  : { duration: reducedMotion ? 0 : 0.2, ease: [0.25, 0.1, 0.25, 1] }
              }
            >
              {cardState === 'pending' ? (
                <MissionSkeleton />
              ) : cardState === 'error' ? (
                <MissionError onRetry={() => onRetry?.()} />
              ) : (
                <MissionCard
                  completed={completedToday}
                  title={home?.dailyMission.name}
                  element={missionElement}
                  onOpen={onOpenMission}
                  onComplete={onCompleteMission}
                  pending={missionPending || leavingForLift}
                />
              )}
            </m.div>
          )}
        </div>
        <div className="relative mx-auto min-h-0 w-full max-w-[320px] flex-1">
          <div
            ref={scrollRef}
            // 쌓을 위치가 화면 밖으로 밀리지 않게 한다.
            style={recordOpen || stacking || leavingForLift ? { overflowY: 'hidden' } : undefined}
            className="absolute inset-0 [scrollbar-width:none] overflow-y-auto overscroll-contain [&::-webkit-scrollbar]:hidden"
            aria-label="돌탑"
            tabIndex={recordOpen ? -1 : 0}
          >
            <div
              ref={observeScrollable}
              data-landing={landing}
              data-first-mission={stoneCount === 2}
              data-placed={stacking && !!home && receivedStoneId === undefined}
              className={cn(
                styles.towerContent,
                'flex min-h-full flex-col items-center justify-end',
              )}
            >
              <m.p
                aria-hidden={hideHeight}
                className="h-[var(--label-space)] shrink-0 text-body-sm text-label-alternative"
                initial={landing ? { opacity: 0 } : false}
                animate={{ opacity: hideHeight ? 0 : 1 }}
                transition={{ duration: reducedMotion ? 0 : 0.2 }}
              >
                {!stacking && (
                  <>
                    <m.span>{roundedHeight}</m.span>cm
                  </>
                )}
              </m.p>
              <div
                ref={towerRef}
                data-open={recordOpen}
                className={cn(styles.tower, 'relative flex shrink-0 flex-col-reverse items-center')}
              >
                {stoneCount > 0 && <div aria-hidden className={styles.shadow} />}
                {Array.from({ length: stoneCount }, (_, index) => {
                  const stone = stackedStones?.[index];
                  const active = stone !== undefined && selected?.id === stone.id;
                  return (
                    <div
                      key={stone?.id ?? index}
                      className={styles.slot}
                      data-mission={index > 0}
                      style={{
                        marginBottom:
                          index === 0 ? 0 : -STONE_OVERLAP[index === 1 ? 'FOUNDATION' : 'MISSION'],
                      }}
                      data-selected={active}
                    >
                      <div data-stone-graphic className={cn(styles.stone, 'relative')}>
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
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        {stacking && receivedStoneId !== undefined && (
          <StoneStackingControls
            towerRef={towerRef}
            stackingPending={stackingPending || !online}
            stackError={stackError}
            onDragStart={() => setStackError(false)}
            towerOverflows={scrollable}
            reducedMotion={reducedMotion}
            onStack={addStone}
          />
        )}
        {(!online || missionError) && (
          <div
            className={cn(
              'absolute inset-x-0 z-30',
              stacking ? 'bottom-[150px]' : 'bottom-[calc(134px-env(safe-area-inset-bottom))]',
            )}
          >
            {online ? (
              <Toast variant="error">{missionError}</Toast>
            ) : (
              <Toast variant="offline">인터넷 연결을 확인해주세요</Toast>
            )}
          </div>
        )}
        {!stacking && !leavingForLift && scrollable && (
          <FloatingButton
            disabled={recordOpen}
            icon="arrow-up"
            onClick={() =>
              scrollRef.current?.scrollTo({
                top: 0,
                behavior: reducedMotion ? 'auto' : 'smooth',
              })
            }
            className="absolute -right-2 bottom-[max(2rem,calc(54px-env(safe-area-inset-bottom)))] z-40"
            aria-label="돌탑 맨 위로 이동"
          />
        )}
        {stackedStones && (
          <button
            type="button"
            aria-label="돌 기록 닫기"
            aria-hidden={!recordOpen}
            disabled={!recordOpen}
            className={cn(
              'fixed inset-0 z-[45] bg-background-normal/70 motion-safe:transition-opacity motion-safe:duration-300 motion-safe:ease-[ease]',
              recordOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
            )}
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
