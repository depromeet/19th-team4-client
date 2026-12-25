'use client';

import { Dialog } from '@base-ui/react/dialog';
import { type ReactNode, useRef } from 'react';

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  /** 줄바꿈은 글자 그대로 보여준다 */
  title: string;
  description?: string;
  children: ReactNode;
};

/** 화면을 어둡게 덮고 아래에서 올라오는 시트 (Figma 02-1, 08, 09: 높이 578px, 위 모서리 24px) */
export function BottomSheet({ open, onClose, title, description, children }: BottomSheetProps) {
  const popupRef = useRef<HTMLDivElement>(null);
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-background-dim transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          ref={popupRef}
          // Enter 로 열면 닫기 버튼이 강조되어 보이므로 시트 자체에 포커스를 둔다.
          initialFocus={popupRef}
          className="fixed inset-x-0 bottom-0 mx-auto flex h-144.5 max-h-[calc(100dvh-env(safe-area-inset-top)-1rem)] w-full max-w-120 flex-col overflow-y-auto overscroll-contain rounded-t-[1.5rem] bg-background-raised text-label-strong transition-[translate] duration-300 ease-[cubic-bezier(0.22,0.8,0.2,1)] outline-none data-ending-style:translate-y-full data-starting-style:translate-y-full motion-reduce:transition-none"
        >
          <Dialog.Close
            aria-label="닫기"
            className="absolute top-5 right-5 grid size-8 cursor-pointer place-items-center rounded-full bg-background-card-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus motion-safe:transition-[scale] motion-safe:active:scale-95"
          >
            <span
              aria-hidden
              className="size-[17.4545px] bg-label-strong"
              style={{ mask: 'url(/images/icons/xmark-small.svg) center / contain no-repeat' }}
            />
          </Dialog.Close>
          <div className="flex shrink-0 flex-col gap-2 px-5 pt-18 text-center">
            <Dialog.Title className="text-headline font-bold tracking-[-0.03em] whitespace-pre-line">
              {title}
            </Dialog.Title>
            {description && (
              <Dialog.Description className="text-body-lg tracking-[-0.02em] text-label-alternative">
                {description}
              </Dialog.Description>
            )}
          </div>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
