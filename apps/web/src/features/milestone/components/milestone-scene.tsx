'use client';

import type { StoneResponse } from '@moun/api/server';
import { useCallback, useEffect, useEffectEvent, useId, useLayoutEffect, useRef } from 'react';

import {
  camera,
  heightLabel,
  mix,
  numberPop,
  REST_TOP,
  sceneFrame,
  STACK_TOP,
  stoneFrame,
  timeline,
} from '@/features/milestone/utils/milestone-motion';
import { StoneColor } from '@/features/milestone/components/stone-color';
import { isLightTheme } from '@/features/milestone/utils/theme';
import { SCENE_STONE, STONE_STEP_RATIO, stoneSway } from '@/features/milestone/utils/tower-layout';
import { balanceLines } from '@/features/milestone/utils/wish-lines';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { TowerStone } from '@/shared/components/ui/tower-stone';
import { stoneHeightMm } from '@/shared/utils/tower-height';

/** 돌탑 가운데 x 는 화면 오른쪽에서 110px (Figma x 292) */
const TOWER_RIGHT = 110;
const STEP = SCENE_STONE * STONE_STEP_RATIO;

type MilestoneSceneProps = {
  dayCount: number;
  /** 단계 기준값(cm), 큰 숫자(예: 20cm), 설명 */
  milestone: { cm: number; label: string; copy: string };
  wish: string;
  /** 아래(주춧돌)부터. 마지막 돌을 쌓아 단계에 닿았다. */
  stones: StoneResponse[];
  /** false 면 움직임 없이 마지막 장면을 바로 보여준다. (동작 줄이기) */
  play?: boolean;
  onClose: () => void;
  onShare?: () => void;
};

type Parts = {
  screen: HTMLDivElement | null;
  safeTop: HTMLDivElement | null;
  haze: HTMLDivElement | null;
  dim: HTMLDivElement | null;
  tint: HTMLDivElement | null;
  cover: HTMLDivElement | null;
  fade: HTMLDivElement | null;
  stones: HTMLDivElement | null;
  blur: SVGFEGaussianBlurElement | null;
  day: HTMLSpanElement | null;
  height: HTMLSpanElement | null;
  copy: HTMLSpanElement | null;
  wish: HTMLParagraphElement | null;
  close: HTMLSpanElement | null;
  share: HTMLDivElement | null;
};

/**
 * 마일스톤 달성 화면. 돌탑을 다시 쌓아 단계 높이를 찍고 문구와 버튼을 보여준다. 누르면 끝으로 건너뛴다.
 * 돌이 수백 개라 React 렌더링 없이 매 프레임 스타일을 직접 바꾼다.
 */
export function MilestoneScene({
  dayCount,
  milestone,
  wish,
  stones,
  play = true,
  onClose,
  onShare,
}: MilestoneSceneProps) {
  const titleId = useId();
  const blurId = `${useId()}blur`;
  const dialogRef = useRef<HTMLDivElement>(null);
  const parts = useRef({} as Parts);
  // 렌더 중에 ref 를 건드리지 않도록 콜백을 한 번만 만든다.
  const set = useCallback(
    <K extends keyof Parts>(key: K) =>
      (element: Parts[K]) => {
        parts.current[key] = element;
      },
    [],
  );

  const line = timeline(stones.length);
  const model = {
    line,
    // 아래부터 n 개를 쌓았을 때 높이(mm)
    heights: stones.reduce((list, stone) => [...list, list.at(-1)! + stoneHeightMm(stone)], [0]),
    // n 번째 돌을 얹을 때 탑이 높아지는 거리 (배율 1 기준 px)
    steps: stones.map((_, n) => (n ? STEP : SCENE_STONE)),
    sways: stones.map(stoneSway),
    milestone,
    blurId,
  };
  const time = useRef(play ? 0 : line.end);
  const draw = useEffectEvent((t: number = time.current) => paint(parts.current, model, t));

  // 첫 화면을 그리기 전에 지금 장면을 맞춘다.
  useLayoutEffect(() => {
    draw();
  });

  useEffect(() => {
    const redraw = () => draw();
    window.addEventListener('resize', redraw);
    return () => window.removeEventListener('resize', redraw);
  }, []);

  useEffect(() => {
    if (time.current >= line.end) return;
    let frameId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // 프레임이 밀려도 장면을 건너뛰지 않고 이어 간다.
      time.current = Math.min(line.end, time.current + Math.min(0.05, (now - last) / 1000));
      last = now;
      draw(time.current);
      if (time.current < line.end) frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [line.end]);

  // 다음 프레임에 마지막 장면을 그린다.
  const skip = () => {
    if (time.current >= line.end) return false;
    time.current = line.end;
    return true;
  };

  // 닫기 버튼에 포커스 링이 뜨지 않게 대화상자 자체에 포커스를 둔다.
  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  const onEscape = useEffectEvent(() => skip() || onClose());
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onEscape();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    // 재생 중에 화면 어디를 눌러도 마지막 장면으로 건너뛴다. (키보드는 Escape)
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal
      aria-labelledby={titleId}
      tabIndex={-1}
      onClick={skip}
      className="fixed inset-0 z-[60] flex justify-center outline-none"
    >
      {/* Figma 1650:34799 (402×874). 좌표는 safe-area 위쪽 끝을 Figma 상태바 아래(y 62)로 본다. */}
      <div ref={set('screen')} className="relative isolate h-dvh w-full max-w-120 overflow-hidden">
        {/* safe-area 위쪽 높이를 px 로 잰다. */}
        <div
          ref={set('safeTop')}
          aria-hidden
          className="invisible absolute h-[env(safe-area-inset-top)] w-0"
        />
        {/* 뒤 홈 화면을 흐린 뒤 바탕색으로 덮는다. */}
        <div ref={set('haze')} aria-hidden className="fixed inset-0 -z-4 backdrop-blur-[14px]" />
        <div ref={set('dim')} aria-hidden className="fixed inset-0 -z-3 bg-background-image-base" />
        <StoneColor
          ref={set('tint')}
          stones={stones.toReversed()}
          className="-z-2 transform-gpu opacity-75 blur-[54px] saturate-150"
        />
        <div ref={set('cover')} aria-hidden className="pointer-events-none absolute inset-0 -z-1">
          <div className="absolute inset-0 bg-background-image-overlay mask-[linear-gradient(to_bottom,rgb(0_0_0/73.7%),rgb(0_0_0/63.2%)_45%,rgb(0_0_0/89.5%))]" />
          <div className="absolute inset-0 bg-background-image-overlay mask-[linear-gradient(to_right,rgb(0_0_0/59.2%),transparent_75%)]" />
        </div>

        {/* 다 올라온 돌탑은 버튼 위(Figma y 604 → 772)에서 투명해진다. --fade 는 올라온 정도. */}
        <div
          ref={set('fade')}
          aria-hidden
          className="pointer-events-none absolute inset-0 mask-[linear-gradient(to_bottom,black_calc(100%_-_236px_-_max(env(safe-area-inset-bottom),1rem)),rgb(0_0_0/calc(1_-_var(--fade,1)))_calc(100%_-_68px_-_max(env(safe-area-inset-bottom),1rem)))]"
        >
          <div ref={set('stones')} className="absolute inset-0">
            {stones.map((stone, n) => (
              <div
                key={stone.id}
                className="absolute top-0 left-0 origin-bottom will-change-transform"
                style={{ width: SCENE_STONE, height: SCENE_STONE, zIndex: n }}
              >
                <TowerStone stone={stone} size={SCENE_STONE} loading="eager" />
              </div>
            ))}
          </div>
          <svg width="0" height="0" className="absolute">
            <filter id={blurId} x="-5%" y="-20%" width="110%" height="140%">
              <feGaussianBlur ref={set('blur')} stdDeviation="0 0" />
            </filter>
          </svg>
        </div>

        <header className="absolute inset-x-0 top-[env(safe-area-inset-top)] flex h-14 items-center justify-end px-4">
          <span ref={set('close')}>
            <IconButton icon="close" aria-label="닫기" onClick={onClose} />
          </span>
        </header>

        <div className="absolute top-[calc(env(safe-area-inset-top)+56px)] left-6">
          <h2 id={titleId}>
            <span ref={set('day')} className="block text-title-md text-label-strong">
              {dayCount}일째
            </span>
            <span
              ref={set('height')}
              className="mt-px block origin-top-left text-[60px] leading-[83px] font-bold tracking-[-0.02em] text-label-strong tabular-nums"
            >
              {milestone.label}
            </span>
            <span
              ref={set('copy')}
              className="mt-0.5 block text-body-lg whitespace-pre-line text-label-alternative"
            >
              {milestone.copy}
            </span>
          </h2>
        </div>

        <div className="absolute inset-x-0 bottom-0 flex flex-col pb-[max(env(safe-area-inset-bottom),1rem)]">
          {/* 아래 끝(버튼 위 27px)을 고정하고 위로 늘어난다. */}
          <p
            ref={set('wish')}
            className="mx-6 mb-[19px] w-44 text-title-md [overflow-wrap:anywhere] whitespace-pre-line text-label-normal"
          >
            {balanceLines(wish, 176).join('\n')}
          </p>
          <div ref={set('share')} className="h-16 px-4 pt-2">
            {onShare && <Button onClick={onShare}>공유하기</Button>}
          </div>
        </div>
      </div>
    </div>
  );
}

type SceneModel = {
  line: ReturnType<typeof timeline>;
  steps: number[];
  sways: number[];
  heights: number[];
  milestone: MilestoneSceneProps['milestone'];
  blurId: string;
};

/** t 시각 장면을 그린다. */
function paint(
  p: Parts,
  { line, steps, sways, heights, milestone, blurId }: SceneModel,
  t: number,
) {
  if (!p.screen) return;
  const frame = sceneFrame(line, t, isLightTheme());
  const width = p.screen.clientWidth;
  const height = p.screen.clientHeight || window.innerHeight;
  const safeTop = p.safeTop?.offsetHeight ?? 0;

  // 배경
  setOpacity(p.haze, frame.blur);
  setOpacity(p.dim, frame.dim);
  setOpacity(p.tint, frame.tint);
  setOpacity(p.cover, frame.cover);
  p.fade?.style.setProperty('--fade', String(frame.rise));

  // 돌탑: 새 돌 윗면이 STACK_TOP 에 오게 탑을 내리고, 다 쌓으면 REST_TOP 까지 올린다.
  const view = camera(line, steps, t);
  const top = safeTop + mix(STACK_TOP, REST_TOP, frame.rise);
  const centerX = width - TOWER_RIGHT;
  const size = SCENE_STONE * view.scale;
  const nodes = p.stones?.children;
  let reach = 0;
  for (let n = 0; n < line.land.length; n++) {
    reach += steps[n]!;
    const node = nodes?.[n] as HTMLElement | undefined;
    if (!node) continue;
    const f = stoneFrame(line, n, t);
    const y = f && top + (view.offset - reach - f.lift) * view.scale;
    // 떨어지기 전이거나 화면 밖이면 그리지 않는다.
    if (!f || y === null || y > height || y + size < 0) {
      node.style.visibility = 'hidden';
      continue;
    }
    node.style.visibility = '';
    node.style.opacity = String(f.opacity);
    node.style.transform = `translate(${centerX + sways[n]! * size - SCENE_STONE / 2}px, ${
      y + size - SCENE_STONE
    }px) scale(${view.scale * f.scaleX}, ${view.scale * f.scaleY})`;
  }

  // 탑을 타고 빠르게 지나갈 때만 세로로 흐리게 한다.
  const before = camera(line, steps, t - 1 / 60);
  const speed = Math.abs(view.offset * view.scale - before.offset * before.scale);
  const blur = speed > 7 ? Math.min(8, speed / 5) : 0;
  if (p.stones) p.stones.style.filter = blur ? `url(#${CSS.escape(blurId)})` : '';
  p.blur?.setAttribute('stdDeviation', `0 ${blur}`);

  // 글자와 버튼
  setOpacity(p.day, frame.title);
  if (p.height) {
    const label = heightLabel(line, heights, milestone.cm, milestone.label, t);
    if (p.height.textContent !== label) p.height.textContent = label;
    p.height.style.opacity = String(frame.title);
    const pop = numberPop(line, t);
    p.height.style.transform = pop ? `scale(${1 + pop})` : '';
  }
  reveal(p.copy, frame.copy, 12);
  reveal(p.wish, frame.wish, 14);
  reveal(p.share, frame.actions, 20);
  setOpacity(p.close, frame.actions);
  // 돌이 쌓이는 동안 닫기와 공유하기는 보이지도 눌리지도 않는다.
  for (const element of [p.close, p.share])
    if (element) element.style.pointerEvents = frame.actions > 0.5 ? '' : 'none';
}

function setOpacity(element: HTMLElement | null, value: number) {
  if (element) element.style.opacity = String(value);
}

/** 아래에서 distance px 올라오며 나타난다. */
function reveal(element: HTMLElement | null, progress: number, distance: number) {
  if (!element) return;
  element.style.opacity = String(progress);
  element.style.transform = progress < 1 ? `translateY(${(1 - progress) * distance}px)` : '';
}
