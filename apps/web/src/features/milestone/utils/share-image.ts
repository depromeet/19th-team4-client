import type { StoneResponse } from '@moun/api/server';

import {
  CARD,
  CARD_SHADOW,
  CARD_WISH_BOTTOM,
  cardStones,
  cardWishLines,
  longLayout,
  type PlacedStone,
  type ShareBackground,
  type ShareContent,
  type ShareKind,
  shareTone,
} from '@/features/milestone/utils/share-layout';
import { isLightTheme } from '@/features/milestone/utils/theme';
import { stoneFallbackSrc, stoneRemoteSrc } from '@/shared/components/ui/tower-stone';

/** 공유 이미지를 canvas 로 그려 PNG 로 만든다. 돌 이미지가 다른 도메인이면 CORS 를 허용해야 한다. */

type Stone = Pick<StoneResponse, 'id' | 'type' | 'assetUrl'>;

type ShareImageInput = ShareContent & {
  kind: ShareKind;
  stones: readonly Stone[];
  background: ShareBackground;
};

/** 저장 이미지 배율. iOS Safari 의 canvas 한도(가로세로 16384px, 넓이 1677만 px) 안에 맞춘다. */
const MAX_SCALE = 3;
const MAX_SIDE = 16_000;
const MAX_AREA = 16_000_000;

export function exportScale(width: number, height: number) {
  return Math.min(
    MAX_SCALE,
    MAX_SIDE / width,
    MAX_SIDE / height,
    Math.sqrt(MAX_AREA / (width * height)),
  );
}

export async function renderShareImage(input: ShareImageInput): Promise<Blob> {
  const { kind, stones, wish } = input;
  const long = kind === 'long' ? longLayout(stones, Boolean(wish)) : null;
  const width = long ? long.width : CARD.width;
  const height = long ? long.height : CARD.height;
  const placed = long ? long.stones : cardStones(stones);

  const fontFamily = getComputedStyle(document.body).fontFamily;
  const [images] = await Promise.all([loadStones(placed), loadFonts(fontFamily)]);

  const scale = exportScale(width, height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas 2d context 를 만들지 못했어요');
  context.scale(scale, scale);

  const theme = readTheme();
  const look = shareTone(input.background) ?? {
    ...theme,
    day: 0.55,
    shadow: theme.light ? 0.12 : long ? 0.5 : 0.45,
  };

  // 바탕. 카드는 모서리를 둥글게 잘라 낸다.
  context.save();
  if (!long) {
    context.beginPath();
    context.roundRect(0, 0, width, height, CARD.radius);
    context.clip();
  }
  context.fillStyle = look.base;
  context.fillRect(0, 0, width, height);

  if (long) drawShadow(context, long.shadow, look.shadow);
  else if (stones.length <= 5) drawShadow(context, CARD_SHADOW, look.shadow);
  for (const { stone, x, y, size } of placed)
    drawContain(context, images.get(stone.id)!, x, y, size);

  const font = (weight: number, size: number) => `${weight} ${size}px ${fontFamily}`;
  context.fillStyle = look.ink;
  context.textBaseline = 'alphabetic';
  if (long) {
    // "N일째 · 높이" 가운데, 그 아래 소원 pill 한 줄
    context.textAlign = 'center';
    setText(context, font(700, 26), -0.02 * 26);
    baseline(context, `${input.dayCount}일째 · ${input.height}`, width / 2, long.titleY, 36, 26);
    if (wish) {
      setText(context, font(600, 14), -0.01 * 14);
      const textWidth = context.measureText(wish).width;
      const pillWidth = textWidth + 28;
      context.fillStyle = look.pill;
      context.beginPath();
      context.roundRect((width - pillWidth) / 2, long.wishY, pillWidth, 34, 17);
      context.fill();
      context.fillStyle = look.ink;
      baseline(context, wish, width / 2, long.wishY + 7, 20, 14);
    }
  } else {
    context.textAlign = 'left';
    context.globalAlpha = look.day;
    setText(context, font(600, 14), -0.01 * 14);
    baseline(context, `${input.dayCount}일째`, CARD.padding, CARD.padding, 20, 14);
    context.globalAlpha = 1;
    setText(context, font(700, 26), -0.02 * 26);
    baseline(context, input.height, CARD.padding, CARD.padding + 22, 36, 26);
    if (wish) {
      const lines = cardWishLines(wish);
      context.globalAlpha = 0.9;
      setText(context, font(600, 14), -0.01 * 14);
      lines.forEach((line, i) =>
        baseline(context, line, CARD.padding, CARD_WISH_BOTTOM - 20 * (lines.length - i), 20, 14),
      );
      context.globalAlpha = 1;
    }
  }
  context.restore();

  return toBlob(canvas);
}

/** 줄 상자(top, lineHeight) 가운데에 글자를 놓는다. CSS 의 행간과 같은 자리다. */
function baseline(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  top: number,
  lineHeight: number,
  fontSize: number,
) {
  const metrics = context.measureText('가');
  const ascent = metrics.fontBoundingBoxAscent || fontSize * 0.93;
  const descent = metrics.fontBoundingBoxDescent || fontSize * 0.24;
  context.fillText(text, x, top + (lineHeight - (ascent + descent)) / 2 + ascent);
}

function setText(context: CanvasRenderingContext2D, font: string, letterSpacing: number) {
  context.font = font;
  // 자간을 지원하지 않는 브라우저는 그대로 그린다.
  if ('letterSpacing' in context) context.letterSpacing = `${letterSpacing}px`;
}

/** 블러 대신 가장자리가 투명해지는 타원으로 바닥 그림자를 그린다. (Safari 는 canvas filter 를 늦게 지원한다) */
function drawShadow(
  context: CanvasRenderingContext2D,
  {
    x,
    y,
    width,
    height,
    blur,
  }: { x: number; y: number; width: number; height: number; blur: number },
  opacity: number,
) {
  const cx = x + width / 2;
  const cy = y + height / 2;
  const rx = width / 2 + blur;
  const ry = height / 2 + blur;
  context.save();
  context.translate(cx, cy);
  context.scale(1, ry / rx);
  const gradient = context.createRadialGradient(0, 0, 0, 0, 0, rx);
  gradient.addColorStop(0, `rgb(21 22 26 / ${opacity})`);
  gradient.addColorStop((width / 2 - blur / 2) / rx, `rgb(21 22 26 / ${opacity * 0.8})`);
  gradient.addColorStop(1, 'rgb(21 22 26 / 0)');
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(0, 0, rx, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

/** object-fit: contain 처럼 정사각형 칸 가운데에 비율을 지켜 그린다. */
function drawContain(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  size: number,
) {
  const ratio = Math.min(size / image.naturalWidth, size / image.naturalHeight);
  const width = image.naturalWidth * ratio;
  const height = image.naturalHeight * ratio;
  context.drawImage(image, x + (size - width) / 2, y + (size - height) / 2, width, height);
}

async function loadImage(src: string, crossOrigin: boolean) {
  const image = new Image();
  if (crossOrigin) image.crossOrigin = 'anonymous';
  image.src = src;
  await image.decode();
  return image;
}

/**
 * 돌 이미지를 CORS 로 불러온다. 없는 이미지는 미리보기처럼 기본 이미지로 바꾸고,
 * 이미지는 있는데 CORS 를 허용하지 않으면 canvas 를 내보낼 수 없어 실패로 알린다.
 */
async function loadStones(placed: readonly PlacedStone<Stone>[]) {
  const entries = await Promise.all(
    placed.map(async ({ stone }) => {
      const remote = stoneRemoteSrc(stone);
      if (remote) {
        try {
          return [stone.id, await loadImage(remote, true)] as const;
        } catch (cause) {
          const exists = await loadImage(remote, false).then(
            () => true,
            () => false,
          );
          if (exists) throw new Error(`돌 이미지가 CORS 를 허용하지 않아요: ${remote}`, { cause });
        }
      }
      return [stone.id, await loadImage(stoneFallbackSrc(stone), false)] as const;
    }),
  );
  return new Map(entries);
}

async function loadFonts(family: string) {
  await Promise.all(
    [600, 700].map((weight) => document.fonts.load(`${weight} 16px ${family}`, '가1')),
  );
}

// canvas 가 다른 도메인 이미지로 더럽혀졌으면 toBlob 이 SecurityError 를 던져 reject 된다.
const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('PNG 를 만들지 못했어요'))),
      'image/png',
    ),
  );

/** 기본 배경(테마 토큰)의 색 */
function readTheme() {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(`--color-${name}`).trim();
  return {
    base: token('background-image-base'),
    ink: token('label-strong'),
    pill: token('line-strong'),
    light: isLightTheme(),
  };
}

/** 예: moun-20cm-card.png */
export const shareFileName = (height: string, kind: ShareKind) =>
  `moun-${height.replace(/[^\w.]/g, '')}-${kind}.png`;
