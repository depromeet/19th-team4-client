'use client';

import type { StoneResponse } from '@moun/api/server';
import type { MotionValue } from 'motion/react';
import {
  type ReactNode,
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
} from 'react';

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
import {
  CARD,
  CARD_STONE,
  CARD_TOWER_TOP,
  CARD_TOWER_X,
  CARD_WISH_BOTTOM,
  type ShareEdits,
  shareTone,
  STONE_BACKDROP,
} from '@/features/milestone/utils/share-layout';
import { StoneColor } from '@/features/milestone/components/stone-color';
import { isLightTheme } from '@/features/milestone/utils/theme';
import { SCENE_STONE, STONE_STEP_RATIO, stoneSway } from '@/features/milestone/utils/tower-layout';
import { balanceLines } from '@/features/milestone/utils/wish-lines';
import { StoneBackdrop } from '@/features/milestone/components/share-images';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { TowerStone } from '@/shared/components/ui/tower-stone';
import { clamp } from '@/shared/utils/easing';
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
  /** 공유 시트로 줄어드는 중이거나 시트가 열려 있다. */
  share?: SceneShare;
  /** 공유 시트. 뒤 바탕과 이 화면 사이에 그린다. */
  children?: ReactNode;
};

export type SceneShare = {
  /** 0 이면 전체 화면, 1 이면 시트의 카드 자리 (스프링이라 1 을 조금 넘기도 한다) */
  progress: MotionValue<number>;
  /** 다 올라온 시트에서 카드 자리 (화면 좌표) */
  target: () => DOMRect | null;
  /** 시트의 진짜 카드로 바꿔 보여주는 중 (이 화면은 숨긴다) */
  settled: boolean;
  /** 편집한 카드 모습. 줄어들며 이 배경과 글자색으로 바뀌어 시트의 카드와 이어진다. */
  edits?: ShareEdits;
};

type Parts = {
  screen: HTMLDivElement | null;
  safeTop: HTMLDivElement | null;
  haze: HTMLDivElement | null;
  dim: HTMLDivElement | null;
  base: HTMLDivElement | null;
  backdrop: HTMLDivElement | null;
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
  share,
  children,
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
  const edits = share?.edits;
  const time = useRef(play ? 0 : line.end);
  // 줄어들기 시작할 때 글자들의 원래 자리를 재 둔다.
  const natural = useRef<Natural | null>(null);
  const draw = useEffectEvent((t: number = time.current) => {
    const m = share?.progress.get() ?? 0;
    if (!m) natural.current = null;
    else natural.current ??= measure(parts.current);
    const target = m ? share?.target() : null;
    paint(
      parts.current,
      model,
      t,
      target && natural.current ? { m, target, natural: natural.current, edits } : null,
    );
  });

  // 첫 화면을 그리기 전에 지금 장면을 맞춘다.
  useLayoutEffect(() => {
    draw();
  });

  useEffect(() => {
    const redraw = () => draw();
    window.addEventListener('resize', redraw);
    return () => window.removeEventListener('resize', redraw);
  }, []);

  // 공유 시트로 줄어들거나 돌아오는 동안 다시 그린다.
  const progress = share?.progress;
  useEffect(() => progress?.on('change', () => draw()), [progress]);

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

  const sharing = Boolean(share);
  const onEscape = useEffectEvent(() => skip() || onClose());
  useEffect(() => {
    if (sharing) return; // 시트가 Escape 를 받는다.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onEscape();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sharing]);

  return (
    // 재생 중에 화면 어디를 눌러도 마지막 장면으로 건너뛴다. (키보드는 Escape)
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal
      aria-labelledby={titleId}
      tabIndex={-1}
      onClick={sharing ? undefined : skip}
      className="fixed inset-0 z-[60] flex justify-center outline-none"
    >
      {/* 뒤 홈 화면을 흐린 뒤 바탕색으로 덮는다. */}
      <div ref={set('haze')} aria-hidden className="fixed inset-0 -z-4 backdrop-blur-[14px]" />
      <div ref={set('dim')} aria-hidden className="fixed inset-0 -z-3 bg-background-image-base" />
      {children && (
        <div className="absolute inset-0 flex justify-center">
          <div className="relative h-full w-full max-w-120">{children}</div>
        </div>
      )}
      {/* Figma 1650:34799 (402×874). 좌표는 safe-area 위쪽 끝을 Figma 상태바 아래(y 62)로 본다. */}
      <div
        ref={set('screen')}
        className="relative isolate h-dvh w-full max-w-120 overflow-hidden"
        aria-hidden={share?.settled || undefined}
        // 시트가 있는 동안에는 시트가 누르기를 받는다. (WebKit 은 clip-path 밖도 누르기를 받는다)
        style={
          share
            ? { visibility: share.settled ? 'hidden' : undefined, pointerEvents: 'none' }
            : undefined
        }
      >
        {/* safe-area 위쪽 높이를 px 로 잰다. */}
        <div
          ref={set('safeTop')}
          aria-hidden
          className="invisible absolute h-[env(safe-area-inset-top)] w-0"
        />
        <div
          ref={set('base')}
          aria-hidden
          className="absolute inset-0 -z-3 bg-background-image-base opacity-0"
          style={{ background: edits && shareTone(edits.background)?.base }}
        >
          {edits?.background === 'stone' && (
            <div
              ref={set('backdrop')}
              className="absolute top-0 left-0 origin-top-left"
              style={{ width: CARD.width, height: CARD.height }}
            >
              <StoneBackdrop stones={stones} blur={STONE_BACKDROP.blur.card} />
            </div>
          )}
        </div>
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

type Rect = { x: number; y: number; width: number; height: number };
/** 줄어들기 전 글자 자리 (화면 기준) */
type Natural = { screen: DOMRect; day: Rect; height: Rect; wish: Rect };
type ShareFrame = { m: number; target: DOMRect; natural: Natural; edits?: ShareEdits };

function measure(p: Parts): Natural | null {
  if (!p.screen || !p.day || !p.height || !p.wish) return null;
  const screen = p.screen.getBoundingClientRect();
  const local = (element: HTMLElement) => {
    const rect = element.getBoundingClientRect();
    return { x: rect.x - screen.x, y: rect.y - screen.y, width: rect.width, height: rect.height };
  };
  return { screen, day: local(p.day), height: local(p.height), wish: local(p.wish) };
}

/**
 * 공유 시트로 줄어드는 동안 글자를 카드 자리로 옮긴다. (기준점 왼쪽 위)
 * @param to 카드(272×340) 안 자리, scale 은 카드 배율에 곱할 글자 크기 비
 */
function moveTo(
  element: HTMLElement | null,
  from: Rect,
  to: { x: number; y: number; scale: number },
  m: number,
) {
  if (!element) return;
  element.style.transformOrigin = '0 0';
  element.style.transform = `translate(${(to.x - from.x) * m}px, ${(to.y - from.y) * m}px) scale(${mix(1, to.scale, m)})`;
}

/** t 시각 장면을 그린다. share 가 있으면 시트의 카드 자리로 m 만큼 줄어든 모습이다. */
function paint(
  p: Parts,
  { line, steps, sways, heights, milestone, blurId }: SceneModel,
  t: number,
  share: ShareFrame | null,
) {
  if (!p.screen) return;
  const m = share?.m ?? 0;
  const shrink = clamp(m);
  // 카드 자리 (화면 기준)와 카드 배율 (272 → 192)
  const card = share && {
    x: share.target.x - share.natural.screen.x,
    y: share.target.y - share.natural.screen.y,
    scale: share.target.width / CARD.width,
  };
  const frame = sceneFrame(line, t, isLightTheme());
  const width = p.screen.clientWidth;
  const height = p.screen.clientHeight || window.innerHeight;
  const safeTop = p.safeTop?.offsetHeight ?? 0;

  // 배경
  setOpacity(p.haze, frame.blur);
  setOpacity(p.dim, frame.dim);
  setOpacity(p.tint, frame.tint * (1 - clamp(shrink * 1.3)));
  // 고른 바탕은 덮개(테마 색)도 같이 걷어야 카드 색이 그대로 보인다.
  const tone = share?.edits && shareTone(share.edits.background);
  setOpacity(p.cover, frame.cover * (tone ? 1 - shrink : 1));
  setOpacity(p.base, clamp(shrink * 2));
  p.fade?.style.setProperty('--fade', String(frame.rise * (1 - clamp(shrink * 1.6))));
  if (share && card) {
    const { screen } = share.natural;
    const inset = [
      card.y,
      screen.width - card.x - share.target.width,
      screen.height - card.y - share.target.height,
      card.x,
    ].map((value) => `${value * m}px`);
    p.screen.style.clipPath = `inset(${inset.join(' ')} round ${mix(0, CARD.radius * card.scale, shrink)}px)`;
  } else p.screen.style.clipPath = '';
  if (p.backdrop)
    p.backdrop.style.transform = card
      ? `translate(${card.x}px, ${card.y}px) scale(${card.scale})`
      : '';

  // 돌탑: 새 돌 윗면이 STACK_TOP 에 오게 탑을 내리고, 다 쌓으면 REST_TOP 까지 올린다.
  const view = camera(line, steps, t);
  let top = safeTop + mix(STACK_TOP, REST_TOP, frame.rise);
  let centerX = width - TOWER_RIGHT;
  let scale = view.scale;
  if (card) {
    top = mix(top, card.y + CARD_TOWER_TOP * card.scale, m);
    centerX = mix(centerX, card.x + CARD_TOWER_X * card.scale, m);
    scale = mix(scale, (CARD_STONE * card.scale) / SCENE_STONE, m);
  }
  const size = SCENE_STONE * scale;
  const nodes = p.stones?.children;
  let reach = 0;
  for (let n = 0; n < line.land.length; n++) {
    reach += steps[n]!;
    const node = nodes?.[n] as HTMLElement | undefined;
    if (!node) continue;
    const f = stoneFrame(line, n, t);
    const y = f && top + (view.offset - reach - f.lift) * scale;
    // 떨어지기 전이거나 화면 밖이면 그리지 않는다.
    if (!f || y === null || y > height || y + size < 0) {
      node.style.visibility = 'hidden';
      continue;
    }
    node.style.visibility = '';
    node.style.opacity = String(f.opacity);
    node.style.transform = `translate(${centerX + sways[n]! * size - SCENE_STONE / 2}px, ${
      y + size - SCENE_STONE
    }px) scale(${scale * f.scaleX}, ${scale * f.scaleY})`;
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
  // 돌이 쌓이는 동안과 시트로 줄어든 뒤에는 닫기와 공유하기가 보이지도 눌리지도 않는다.
  for (const element of [p.close, p.share])
    if (element) element.style.pointerEvents = frame.actions > 0.5 && !share ? '' : 'none';

  // 공유 시트로 줄어들기: 설명과 버튼은 처음 25% 안에 사라지고, 글자는 카드 자리로 간다.
  if (share && card) {
    const { natural } = share;
    if (p.copy) p.copy.style.opacity = String(frame.copy * (1 - clamp(shrink * 4)));
    if (p.share) p.share.style.opacity = String(frame.actions * (1 - clamp(shrink * 4)));
    if (p.close) p.close.style.opacity = String(frame.actions * (1 - clamp(shrink * 3)));
    const at = (x: number, y: number, size: number) => ({
      x: card.x + x * card.scale,
      y: card.y + y * card.scale,
      scale: size * card.scale,
    });
    tintText(p.day, tone?.ink, '--color-label-strong', shrink);
    tintText(p.height, tone?.ink, '--color-label-strong', shrink);
    tintText(p.wish, tone?.ink, '--color-label-normal', shrink);
    if (p.wish && share.edits?.showWish === false)
      p.wish.style.opacity = String(frame.wish * (1 - shrink));
    moveTo(p.day, natural.day, at(CARD.padding, CARD.padding, 14 / 17), m);
    moveTo(p.height, natural.height, at(CARD.padding, 46, 26 / 60), m);
    const wishScale = (14 / 17) * card.scale;
    moveTo(
      p.wish,
      natural.wish,
      {
        x: card.x + CARD.padding * card.scale,
        y: card.y + CARD_WISH_BOTTOM * card.scale - natural.wish.height * wishScale,
        scale: wishScale,
      },
      m,
    );
  } else {
    if (p.day) p.day.style.transform = '';
    for (const element of [p.day, p.height, p.wish]) if (element) element.style.color = '';
  }
}

/** 화면 글자색에서 카드 글자색으로 바꾼다. */
function tintText(element: HTMLElement | null, ink: string | undefined, base: string, p: number) {
  if (!element) return;
  element.style.color = ink
    ? `color-mix(in srgb, ${ink} ${Math.round(p * 100)}%, var(${base}))`
    : '';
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
