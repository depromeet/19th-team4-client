'use client';

import { Dialog } from '@base-ui/react/dialog';
import { useRef, type ReactNode } from 'react';

import { Icon } from './icon';

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
};

/** 화면 아래에서 올라오는 시트. 제목 아래의 내용은 children 으로 채운다. */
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
        <Dialog.Backdrop className="fixed inset-0 bg-background-dim transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          ref={popupRef}
          // 여는 순간 닫기 버튼에 포커스 테두리가 생기지 않게 시트 자체에 포커스를 둔다.
          initialFocus={popupRef}
          className="fixed inset-x-0 bottom-0 mx-auto flex max-h-[calc(100dvh-env(safe-area-inset-top)-1rem)] min-h-[min(36.125rem,85dvh)] w-full max-w-120 flex-col overflow-y-auto rounded-t-3xl bg-background-raised pb-[env(safe-area-inset-bottom)] text-label-strong transition-transform duration-300 ease-out outline-none data-ending-style:translate-y-full data-starting-style:translate-y-full motion-reduce:transition-none"
        >
          <div className="flex justify-end px-5 pt-5">
            <Dialog.Close
              aria-label="닫기"
              className="relative grid size-8 cursor-pointer place-items-center rounded-full bg-background-card-strong text-label-strong after:absolute after:-inset-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
            >
              <Icon name="close" size={18} className="size-4" />
            </Dialog.Close>
          </div>
          <div className="flex flex-col gap-2 px-5 pt-5 text-center">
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

/** 시트가 열린 동안 화면 맨 위에 띄우는 안내. 시트 밖은 보조 기술에서 숨겨지므로 시트 안에 둔다. */
export function SheetToast({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 top-[calc(env(safe-area-inset-top)+0.5rem)] mx-auto w-full max-w-120 px-4">
      {children}
    </div>
  );
}
