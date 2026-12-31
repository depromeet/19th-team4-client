'use client';

import type { MissionDetailElement, HomeResponse, StoneResponse } from '@moun/api/server';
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
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';

import { MissionCard } from '@/features/stone/components/mission-card';
import { MissionError } from '@/features/stone/components/mission-error';
import { MissionSkeleton } from '@/features/stone/components/mission-skeleton';
import { StoneStackingControls } from '@/features/stone/components/stone-stacking-controls';
import { TowerHeader } from '@/features/stone/components/tower-header';
import { WishBloom } from '@/features/stone/components/wish-bloom';
import { StoneRecordContainer } from '@/features/stone/containers/stone-record-container';
import { useStoneSelection } from '@/features/stone/hooks/use-stone-selection';
import {
  clearDropOrigin,
  playFoundationDrop,
  readDropOrigin,
} from '@/features/stone/utils/foundation-drop';
import { STONE_STEP } from '@/features/stone/utils/landing';
import { FloatingButton } from '@/shared/components/ui/floating-button';
import { Toast } from '@/shared/components/ui/toast';
import { TowerStone } from '@/shared/components/ui/tower-stone';
import { useOnlineStatus } from '@/shared/hooks/use-online-status';
import { cn } from '@/shared/utils/cn';
import { formatHeight, stoneHeightMm, towerHeightMm } from '@/shared/utils/tower-height';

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
  receivedStone?: StoneResponse;
  home?: HomeResponse;
  fortune?: string;
  fortuneDate?: string;
  fortunePending?: boolean;
  missionElement?: MissionDetailElement;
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
  receivedStone,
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
  const lifting = stacking || leavingForLift;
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
  const observeHeader = useCallback((header: HTMLDivElement | null) => {
    if (!header) return;
    const observer = new ResizeObserver(() => {
      header.parentElement?.style.setProperty('--header-height', `${header.offsetHeight}px`);
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  const online = useOnlineStatus();
  const reducedMotion = useReducedMotion();
  const landing = animateHeightInitially && !homeState && !reducedMotion;
  const stones = home?.stackedStones;
  const targetHeight = stones ? towerHeightMm(stones) : 0;
  const topStone = stones?.at(-1);
  const initialHeight =
    landing && topStone ? Math.max(0, targetHeight - stoneHeightMm(topStone)) : targetHeight;
  const height = useMotionValue(initialHeight);
  const heightLabel = useTransform(height, (value) => formatHeight(Math.round(value)));
  const towerRef = useRef<HTMLDivElement>(null);
  // 주춧돌 화면에서 바로 넘어왔으면 그 자리에서부터 돌이 떨어진다.
  const [dropOrigin] = useState(() => (page === 'home' ? readDropOrigin() : null));
  const revealClass = dropOrigin && styles.reveal;

  const stackedStones = stacking ? undefined : home?.stackedStones;
  const { selected, select } = useStoneSelection(towerRef, scrollRef, stackedStones);
  const recordOpen = Boolean(selected);
  const recordId = selected && `stone-record-${selected.id}`;

  async function addStone() {
    // 안착 애니메이션 도중 연결이 끊길 수 있다.
    if (stackingPending || !onlineManager.isOnline()) return false;
    if (!receivedStone || !stackStone) return false;
    await stackStone(receivedStone.id);
    onStacked?.();
    return true;
  }

  useLayoutEffect(() => {
    height.set(initialHeight);
    if (!landing) return;
    const animation = animate(height, targetHeight, { delay: 0.32, duration: 0.45 });
    return () => animation.stop();
  }, [height, initialHeight, landing, targetHeight]);

  const canDrop = Boolean(dropOrigin) && !homeState && stoneCount === 1;
  useLayoutEffect(() => {
    const image = towerRef.current?.querySelector('img');
    const shadow = towerRef.current?.querySelector<HTMLElement>('[data-stone-shadow]');
    if (!canDrop || !dropOrigin || !image || !shadow) return;
    // 뒤로 돌아오거나 다시 그려도 한 번만 떨어지게, 다 떨어지면 자리를 지운다.
    const timer = setTimeout(clearDropOrigin, 1_500);
    const cancel = playFoundationDrop(image, shadow, dropOrigin);
    return () => {
      clearTimeout(timer);
      cancel();
    };
  }, [canDrop, dropOrigin]);

  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [stacking, stoneCount, scrollRef]);
  const cardState = homeState ?? missionState;
  const hideCard = recordOpen || leavingForLift;
  const hideHeight = stacking || hideCard || !!homeState;

  return (
    <LazyMotion features={domMax}>
      <main
        style={{ '--stone-step': `${STONE_STEP}px` } as CSSProperties}
        inert={leavingForLift}
        className={cn(styles.screen, 'relative isolate flex-none')}
      >
        <div aria-hidden className={styles.background} />
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-[calc(var(--tower-bottom)-8px)] left-1/2 -z-10 h-90 w-75 -translate-x-1/2 rounded-full bg-accent-normal opacity-12 blur-[35px]"
        />
        {dropOrigin && <WishBloom className={styles.bloomOut} />}
        <div
          ref={observeHeader}
          className={cn(
            'absolute inset-x-0 top-0 z-50',
            recordOpen && 'pointer-events-none',
            revealClass,
          )}
        >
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
        <div
          ref={scrollRef}
          className={cn(
            'relative mx-auto h-full max-w-[320px] [scrollbar-width:none] overscroll-contain [&::-webkit-scrollbar]:hidden',
            recordOpen || lifting ? 'overflow-y-hidden' : 'overflow-y-auto',
          )}
          aria-label="돌탑"
          tabIndex={recordOpen ? -1 : 0}
        >
          <div
            ref={observeScrollable}
            data-landing={landing}
            data-stacking={lifting}
            data-placed={stacking && !!home && !receivedStone}
            className={cn(styles.towerContent, 'flex min-h-full flex-col items-center justify-end')}
          >
            <m.p
              aria-hidden={hideHeight}
              className="h-[var(--label-space)] shrink-0 text-body-sm text-label-alternative"
              initial={landing ? { opacity: 0 } : false}
              animate={{ opacity: hideHeight ? 0 : 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.2 }}
            >
              {!stacking && <m.span className={cn(revealClass)}>{heightLabel}</m.span>}
            </m.p>
            <div
              ref={towerRef}
              data-open={recordOpen}
              className={cn(styles.tower, 'relative flex shrink-0 flex-col-reverse items-center')}
            >
              {stoneCount > 0 && <div aria-hidden data-stone-shadow className={styles.shadow} />}
              {home?.stackedStones.map((stone, index) => {
                const active = selected?.id === stone.id;
                return (
                  <div key={stone.id} className={styles.slot} data-selected={active}>
                    <div className={cn(styles.stone, 'relative')}>
                      <TowerStone stone={stone} alt={`${index + 1}번째 돌`} />
                      {!stacking && stone.type === 'MISSION' && stone.status === 'STACKED' && (
                        <button
                          type="button"
                          aria-label={`${index + 1}번째 돌 기록`}
                          aria-expanded={active}
                          aria-controls={active ? recordId : undefined}
                          disabled={recordOpen && !active}
                          className="pointer-events-auto absolute inset-0 my-auto h-[var(--stone-step)] cursor-pointer focus-visible:outline-2 focus-visible:outline-line-focus"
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
        {stacking && receivedStone && (
          <StoneStackingControls
            stone={receivedStone}
            towerRef={towerRef}
            stackingPending={stackingPending || !online}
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
        {!lifting && scrollable && (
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
