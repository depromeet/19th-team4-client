import { Dialog } from '@base-ui/react/dialog';
import { useState } from 'react';

/** 다시 뽑기 버튼과 같은 위치에 원형 구멍을 내고, 첫 탭은 어디서든 안내만 닫는다. */
export function RedrawGuide({ onClose }: { onClose: () => void }) {
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null);

  return (
    <div ref={setAnchor} className="absolute inset-0 z-10">
      {anchor && (
        <Dialog.Root open onOpenChange={onClose}>
          <Dialog.Portal container={anchor}>
            <Dialog.Popup className="absolute inset-0 flex items-center outline-none">
              <div className="size-11 rounded-full shadow-[0_0_0_150vmax_rgb(0_0_0/65%)]" />
              <div className="absolute top-14 -right-28 h-28 w-[28rem] bg-radial-[closest-side] from-black/70 from-20% to-transparent" />
              <svg
                aria-hidden
                width="24"
                height="38"
                viewBox="0 0 24 38"
                className="absolute top-14 right-2 fill-none stroke-static-white"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 34Q23 27 14 3M9 12l5-9 8 6" />
              </svg>
              <Dialog.Title className="absolute top-[83px] right-[34px] text-right text-body-md-strong whitespace-nowrap text-static-white">
                하루 한 번 다른 개운법을
                <br />
                뽑을 수 있어요
              </Dialog.Title>
              <Dialog.Close
                aria-label="다시 뽑기 안내 닫기"
                className="fixed inset-0 cursor-pointer outline-none"
              />
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </div>
  );
}
