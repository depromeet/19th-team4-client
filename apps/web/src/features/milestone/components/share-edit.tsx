'use client';

import type { StoneResponse } from '@moun/api/server';
import { m } from 'motion/react';
import { useEffect, useEffectEvent, useId, useRef, useState } from 'react';

import {
  ShareCard,
  ShareLongImage,
  StoneBackdrop,
} from '@/features/milestone/components/share-images';
import {
  CARD,
  editBackgrounds,
  longLayout,
  type ShareBackground,
  type ShareContent,
  type ShareEdits,
  type ShareKind,
  STONE_BACKDROP,
} from '@/features/milestone/utils/share-layout';
import { useBackButton } from '@/features/milestone/hooks/use-back-button';
import { isLightTheme } from '@/features/milestone/utils/theme';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { Switch } from '@/shared/components/ui/switch';
import { cn } from '@/shared/utils/cn';

const PREVIEW = { width: 290, height: 362.5 };
const PREVIEW_SCALE = PREVIEW.width / CARD.width;
const SWATCH = 28;

const BACKGROUND_LABEL: Record<ShareBackground, string> = {
  default: '기본 배경',
  black: '검정 배경',
  white: '흰색 배경',
  stone: '내 돌 색 배경',
};

type ShareEditProps = Omit<ShareContent, 'wish'> & {
  /** 아래(주춧돌)부터 */
  stones: StoneResponse[];
  wish: string | null;
  kind: ShareKind;
  initial: ShareEdits;
  onClose: () => void;
  onDone: (edits: ShareEdits) => void;
};

/** 공유 이미지 편집. 배경과 소원 보이기를 고르고 [완료]로 시트에 반영한다. */
export function ShareEdit({
  dayCount,
  height,
  wish,
  stones,
  kind,
  initial,
  onClose,
  onDone,
}: ShareEditProps) {
  const [draft, setDraft] = useState(initial);
  const [confirm, setConfirm] = useState(false);
  const [backgrounds] = useState(() => editBackgrounds(isLightTheme()));
  const dirty = draft.background !== initial.background || draft.showWish !== initial.showWish;
  const back = () => (dirty ? setConfirm(true) : onClose());
  const onEscape = useEffectEvent(back);
  useBackButton(back);
  const { background, showWish } = draft;
  const titleId = useId();
  const wishId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const content = { dayCount, height, wish: showWish ? wish : null, stones, background };

  useEffect(() => {
    rootRef.current?.focus();
  }, []);

  useEffect(() => {
    if (confirm) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onEscape();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirm]);

  return (
    <m.div
      ref={rootRef}
      role="dialog"
      aria-modal
      aria-labelledby={titleId}
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 flex flex-col bg-background-raised pt-[env(safe-area-inset-top)] text-label-strong outline-none"
    >
      <h2 id={titleId} className="sr-only">
        공유 이미지 편집
      </h2>
      <header className="flex h-14 items-center px-2">
        <IconButton
          icon="back"
          aria-label="뒤로 가기"
          className="bg-transparent backdrop-blur-none"
          onClick={back}
        />
      </header>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[33.5px]">
        <Preview kind={kind} content={content} />
        <div role="radiogroup" aria-label="배경" className="flex gap-4">
          {backgrounds.map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={option === background}
              aria-label={BACKGROUND_LABEL[option]}
              onClick={() => setDraft({ ...draft, background: option })}
              className="relative overflow-hidden rounded-full"
              style={{ width: SWATCH, height: SWATCH }}
            >
              <Swatch background={option} stones={stones} />
              <span
                aria-hidden
                className={cn(
                  'absolute inset-0 rounded-full border',
                  option === background
                    ? 'border-[1.5px] border-label-strong'
                    : 'border-line-strong',
                )}
              />
            </button>
          ))}
        </div>
      </div>

      {wish && (
        <div className="mt-6 flex h-13 items-center justify-between px-6">
          <label htmlFor={wishId} className="text-body-lg">
            소원 보여주기
          </label>
          <Switch
            id={wishId}
            checked={showWish}
            onCheckedChange={(show) => setDraft({ ...draft, showWish: show })}
          />
        </div>
      )}

      <div className="px-4 pt-9 pb-[max(env(safe-area-inset-bottom),1rem)]">
        <Button onClick={() => onDone(draft)}>완료</Button>
      </div>

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="편집을 그만할까요?"
        description="바꾼 내용은 저장되지 않아요."
        cancelLabel="그만하기"
        onCancel={onClose}
        confirmLabel="계속 편집"
        onConfirm={() => setConfirm(false)}
        pending={false}
        error={null}
      />
    </m.div>
  );
}

function Preview({
  kind,
  content,
}: {
  kind: ShareKind;
  content: ShareContent & { stones: StoneResponse[]; background: ShareBackground };
}) {
  if (kind === 'card') {
    return (
      <div className="relative shrink-0" style={{ width: PREVIEW.width, height: PREVIEW.height }}>
        <ShareCard
          {...content}
          className="origin-top-left"
          style={{ transform: `scale(${PREVIEW_SCALE})` }}
        />
        <Outline radius={CARD.radius * PREVIEW_SCALE} />
      </div>
    );
  }
  const layout = longLayout(content.stones, Boolean(content.wish));
  const scale = Math.min(PREVIEW.width / layout.width, PREVIEW.height / layout.height);
  return (
    <div
      className="relative shrink-0"
      style={{ width: layout.width * scale, height: layout.height * scale }}
    >
      <ShareLongImage
        {...content}
        className="origin-top-left"
        style={{ transform: `scale(${scale})`, borderRadius: 40 }}
      />
      <Outline radius={40 * scale} />
    </div>
  );
}

function Outline({ radius }: { radius: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 border border-line-strong"
      style={{ borderRadius: radius }}
    />
  );
}

function Swatch({ background, stones }: { background: ShareBackground; stones: StoneResponse[] }) {
  if (background !== 'stone') {
    return (
      <span
        aria-hidden
        className={cn(
          'absolute inset-0',
          background === 'default' && 'bg-background-image-base',
          background !== 'default' && 'bg-label-system',
        )}
      />
    );
  }
  // 카드 배경을 그대로 줄여 쓴다.
  const scale = 0.108;
  return (
    <span
      aria-hidden
      className="absolute origin-top-left"
      style={{
        left: (SWATCH - CARD.width * scale) / 2,
        top: (SWATCH - CARD.height * scale) / 2,
        width: CARD.width,
        height: CARD.height,
        transform: `scale(${scale})`,
      }}
    >
      <StoneBackdrop stones={stones} blur={STONE_BACKDROP.blur.card} overlay={0.6} />
    </span>
  );
}
