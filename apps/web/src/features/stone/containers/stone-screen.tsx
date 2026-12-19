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
import { onlineManager } from '@tanstack/react-query';
import type { DailyMissionResponseElement, HomeResponse } from '@moun/api/server';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, ViewTransition } from 'react';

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
import { useOnlineStatus } from '@/shared/hooks/use-online-status';
import { FloatingButton } from '@/shared/components/ui/floating-button';
import { Toast } from '@/shared/components/ui/toast';
import { cn } from '@/shared/utils/cn';

import styles from './stone-screen.module.css';

type Screen = 'stacking' | 'tower';

type StoneScreenProps = {
  page?: 'home' | 'stacking';
  onOpenMission?: () => void;
  onCompleteMission?: () => void;
  missionPending?: boolean;
  leavingForLift?: boolean;
  missionError?: string;
  onStacked?: () => void;
  onResume?: () => void;
  previewCompletedInitially?: boolean;
  animateHeightInitially?: boolean;
  targetStoneId?: string | null;
  home?: HomeResponse;
  previewWish?: string;
  fortune?: string;
  /** 운세 응답의 날짜 ('YYYY-MM-DD') */
  fortuneDate?: string;
  fortunePending?: boolean;
  missionElement?: DailyMissionResponseElement;
  stackStone?: (id: number) => Promise<void>;
  stackingPending?: boolean;
  /** 홈을 받지 못했을 때. 돌탑 없이 헤더와 미션 카드 자리만 보여준다. */
  homeState?: 'pending' | 'error';
  /** 미션(개운법)만 받지 못했을 때. 돌탑은 그대로 두고 카드만 바꾼다. */
  missionState?: 'error';
  onRetry?: () => void;
};

export function StoneScreen({
  page = 'home',
  onOpenMission,
  onCompleteMission,
  missionPending,
  leavingForLift = false,
  missionError,
  onStacked,
  onResume,
  previewCompletedInitially = false,
  animateHeightInitially = false,
  targetStoneId = null,
  home,
  previewWish,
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
    ? home.dailyMission.status === 'COMPLETED' && !leavingForLift
    : previewCompleted || previewCompletedInitially;
  const displayedStones = home
    ? home.stackedStones.map((stone) => (stone.type === 'FOUNDATION' ? '주춧돌' : '미션돌'))
    : homeState
      ? []
      : previewCompletedInitially && stones.length === 1
        ? [...stones, '미션돌']
        : stones;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);
  // ref 가 렌더마다 바뀌면 ResizeObserver 를 매번 다시 만들므로 고정한다.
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

  async function addStone() {
    // 안착하는 사이 연결이 끊겼으면 쌓지 않는다. (돌은 컨트롤에서 원위치로 돌아간다)
    if (settling.current || stackingPending || !onlineManager.isOnline()) return;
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
  const cardState = homeState ?? missionState;
  const hideCard = recordOpen || leavingForLift;

  return (
    <LazyMotion features={domMax}>
      <main
        ref={screenRef}
        className={cn(
          styles.screen,
          'relative isolate flex h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-0 flex-none flex-col',
        )}
      >
        <div aria-hidden className={styles.background} />
        <TowerHaze mode={screen === 'tower' && completedToday ? 'completed' : screen} />
        {/* 헤더, 운세, 미션 카드는 고정하고, 돌탑은 그 아래로 지나가며 스크롤한다. */}
        <div className={cn('absolute inset-x-0 top-0 z-50', recordOpen && 'pointer-events-none')}>
          {/* Figma 44: 돌탑이 길어 스크롤되면 헤더 뒤를 배경색으로 덮고, 아래 63px 동안 투명하게 풀어 돌이 헤더 밑으로 사라지게 한다. */}
          {scrollable && (
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-x-6 top-[calc(-1*env(safe-area-inset-top))] -bottom-[59px] -z-10 bg-linear-to-b from-background-normal from-[calc(100%-63px)] to-transparent"
            />
          )}
          <TowerHeader
            home={home}
            previewWish={previewWish}
            homeState={homeState}
            fortune={fortune}
            fortuneDate={fortuneDate}
            fortunePending={fortunePending}
            recordOpen={recordOpen}
          />
          {screen === 'tower' && (
            <m.div
              inert={hideCard}
              className="-mx-1 mt-2.5"
              initial={animateHeightInitially && !reducedMotion ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: hideCard ? 0 : 1, y: 0 }}
              transition={
                animateHeightInitially && !newStoneLanded && !hideCard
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
                  onComplete={home ? onCompleteMission : () => setScreen('stacking')}
                  pending={missionPending || leavingForLift}
                />
              )}
            </m.div>
          )}
        </div>
        <div className="relative mx-auto min-h-0 w-full max-w-[320px] flex-1">
          <div
            ref={scrollRef}
            // 쌓는 동안은 맨 위 돌(드래그 목표)이 화면 밖으로 밀리지 않게 스크롤을 잠근다.
            style={recordOpen || screen === 'stacking' ? { overflowY: 'hidden' } : undefined}
            className="absolute inset-0 [scrollbar-width:none] overflow-y-auto overscroll-contain [&::-webkit-scrollbar]:hidden"
            aria-label="돌탑"
            tabIndex={recordOpen ? -1 : 0}
          >
            <div
              ref={observeScrollable}
              data-stacking={screen === 'stacking'}
              className={cn(
                styles.towerContent,
                'flex min-h-full flex-col items-center justify-end',
              )}
            >
              {screen === 'tower' && (
                <p
                  className={cn(
                    'mb-4 text-body-sm text-label-alternative [@media(max-height:640px)]:mb-2',
                    animateHeightInitially && !reducedMotion && '-translate-y-4',
                  )}
                  style={{ visibility: !homeState && !recordOpen ? 'visible' : 'hidden' }}
                >
                  <m.span>{roundedHeight}</m.span>cm
                </p>
              )}
              <ViewTransition
                name={
                  !reducedMotion && (leavingForLift || page === 'stacking')
                    ? 'mission-tower'
                    : 'auto'
                }
                share="auto"
                default="none"
              >
                <m.div
                  ref={towerRef}
                  data-open={recordOpen}
                  className={cn(
                    styles.tower,
                    'relative flex shrink-0 flex-col-reverse items-center',
                  )}
                  initial={
                    screen === 'tower' && animateHeightInitially && !reducedMotion
                      ? { y: -24 }
                      : false
                  }
                  animate={{ y: 0 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                >
                  {displayedStones.length > 0 && <div aria-hidden className={styles.shadow} />}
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
                            index === 0
                              ? 0
                              : -STONE_OVERLAP[index === 1 ? 'FOUNDATION' : 'MISSION'],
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
                          className={cn(styles.stone, 'relative')}
                        >
                          <div role="img" aria-label={`${index + 1}번째 돌`}>
                            <TowerStone
                              foundation={
                                home
                                  ? home.stackedStones[index]?.type === 'FOUNDATION'
                                  : index === 0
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
              </ViewTransition>
            </div>
          </div>
        </div>
        {screen === 'stacking' && !homeState && (
          <StoneStackingControls
            towerRef={towerRef}
            home={Boolean(home)}
            receivedStone={Boolean(receivedStone)}
            // 오프라인이면 끌어 올리기를 막는다. (Figma 33 B 상태)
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
              screen === 'stacking'
                ? 'bottom-[150px]'
                : 'bottom-[calc(134px-env(safe-area-inset-bottom))]',
            )}
          >
            {online ? (
              <Toast variant="error">{missionError}</Toast>
            ) : (
              <Toast variant="offline">인터넷 연결을 확인해주세요</Toast>
            )}
          </div>
        )}
        {screen === 'tower' && scrollable && (
          <FloatingButton
            disabled={recordOpen}
            icon="arrow-up"
            onClick={() =>
              scrollRef.current?.scrollTo({
                top: 0,
                behavior: reducedMotion ? 'auto' : 'smooth',
              })
            }
            className="absolute right-0 bottom-[max(2rem,calc(54px-env(safe-area-inset-bottom)))] z-40"
            aria-label="돌탑 맨 위로 이동"
          />
        )}
        <FloatingButton
          disabled={recordOpen || Boolean(homeState)}
          icon="stack"
          aria-label={onResume ? '받은 돌 쌓기' : '돌탑 보기'}
          onClick={onResume ?? (() => setScreen('tower'))}
          // Figma 33(360:2647)은 x 26, 31은 x 24다.
          className={cn(
            'absolute bottom-[max(2rem,calc(54px-env(safe-area-inset-bottom)))] z-40',
            screen === 'stacking' ? 'left-0.5' : 'left-0',
          )}
        />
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
