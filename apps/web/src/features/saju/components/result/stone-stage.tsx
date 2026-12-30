'use client';

import type { MotionValue } from 'motion/react';
import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';

import { WishGemTransition } from '@/shared/components/wish-transition';

import type { CardKey } from '../../utils/cards';
import type { LoadedStones } from '../../utils/stone-images';
import { STONE_KEYS, type StoneKey, StoneWorld } from '../../utils/stone-world';
import { StoneImage } from './stone-image';

/** 돌은 이 너비로 그려 두고 transform 으로만 줄인다. */
const DRAWN_WIDTH = 240;
const SMALL_HEIGHT = 770;
const SHADOW_WIDTH = 100;

export type StoneStart = { centerX: number; centerY: number; width: number };

type StoneStageProps = {
  stones: LoadedStones;
  position: MotionValue<number>;
  card: CardKey;
  /** 11-13 에서 개운법이 정해진 횟수 */
  remedyPicks: number;
  /** 11-1 에서 보이던 내 돌의 자리 */
  start: StoneStart | null;
  still: boolean;
  /** 마지막 화면에서 돌탑이 설 상자 */
  towerRef: RefObject<HTMLElement | null>;
};

/** 화면이 바뀌어도 이어지는 돌들 */
export function StoneStage({
  stones,
  position,
  card,
  remedyPicks,
  start,
  still,
  towerRef,
}: StoneStageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const floorRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<StoneWorld>(null);

  useLayoutEffect(() => {
    const root = rootRef.current!;
    const world = new StoneWorld(
      Object.fromEntries(STONE_KEYS.map((key) => [key, stones[key].ratio])) as Record<
        StoneKey,
        number
      >,
      still,
    );
    worldRef.current = world;

    const measure = () => {
      const tower = towerRef.current;
      if (!tower || !root.clientHeight) return;
      // 화면은 넘기는 동안 transform 으로만 움직이므로 레이아웃 좌표를 쓴다.
      const top = tower.offsetTop;
      world.setLayout({
        width: root.clientWidth,
        height: root.clientHeight,
        windowWidth: document.documentElement.clientWidth,
        ground: floorRef.current!.offsetHeight,
        scale: root.clientHeight <= SMALL_HEIGHT ? 0.8 : 1,
        tower: { bottom: top + tower.offsetHeight, height: tower.offsetHeight },
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(towerRef.current!);
    if (start) world.dropMine(start);

    const elements = STONE_KEYS.map((key) => ({
      key,
      stone: root.querySelector<HTMLElement>(`[data-stone='${key}']`)!,
      shadow: root.querySelector<HTMLElement>(`[data-shadow='${key}']`)!,
    }));
    const draw = () => {
      for (const { key, stone, shadow } of elements) {
        const frame = world.frame(key, position.get());
        stone.style.visibility = shadow.style.visibility = frame.visible ? 'visible' : 'hidden';
        if (!frame.visible) continue;
        const drawnHeight = DRAWN_WIDTH * stones[key].ratio;
        // 돌의 밑면 가운데를 자리에 맞추고, 제 가운데를 축으로 돌린다.
        stone.style.transform = `translate3d(${frame.x - DRAWN_WIDTH / 2}px, ${
          frame.y - frame.height / 2 - drawnHeight / 2
        }px, 0) rotate(${frame.rotation}deg) scale(${frame.width / DRAWN_WIDTH})`;
        shadow.style.opacity = String(frame.shadow);
        shadow.style.transform = `translate3d(${frame.x - SHADOW_WIDTH / 2}px, ${
          frame.shadowY - 8
        }px, 0) scale(${frame.shadowWidth / SHADOW_WIDTH}, ${frame.scale})`;
      }
    };

    let last = performance.now();
    let request = 0;
    const tick = (now: number) => {
      world.advance(Math.min(0.1, Math.max(0, (now - last) / 1000)));
      last = now;
      draw();
      request = requestAnimationFrame(tick);
    };
    // 첫 프레임부터 제자리에 보이게 한다.
    world.advance(1 / 240);
    draw();
    request = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(request);
      observer.disconnect();
    };
  }, [position, start, still, stones, towerRef]);

  useEffect(() => {
    worldRef.current!.enter(card);
  }, [card, stones, still, start]);
  useEffect(() => {
    if (remedyPicks) worldRef.current!.pickRemedy();
  }, [remedyPicks]);

  return (
    <div ref={rootRef} aria-hidden className="pointer-events-none absolute inset-0 -z-1">
      <div ref={floorRef} className="absolute bottom-0 h-(--ground)" />
      {STONE_KEYS.map((key) => (
        <div
          key={key}
          data-shadow={key}
          className="absolute top-0 left-0 h-4 rounded-[50%] bg-[radial-gradient(closest-side,#15161a33,transparent)]"
          style={{ width: SHADOW_WIDTH }}
        />
      ))}
      {STONE_KEYS.map((key) => {
        const image = <StoneImage stone={stones[key]} width={DRAWN_WIDTH} />;
        return (
          <div key={key} data-stone={key} className="absolute top-0 left-0 will-change-transform">
            {/* 돌탑 소개로 넘어가면 그 화면의 원석 자리로 날아간다. */}
            {key === 'mine' ? (
              <WishGemTransition>
                <div>{image}</div>
              </WishGemTransition>
            ) : (
              image
            )}
          </div>
        );
      })}
    </div>
  );
}
