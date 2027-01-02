import { Dialog } from '@base-ui/react/dialog';
import { useRef } from 'react';

import { IconButton } from '@/shared/components/ui/icon-button';

import styles from './redraw-guide.module.css';

export function RedrawGuide({ open, onClose }: { open: boolean; onClose: () => void }) {
  const anchor = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);

  return (
    <Dialog.Root open={open} onOpenChange={onClose}>
      <div ref={anchor} className="absolute inset-0 z-10 empty:hidden" />
      <Dialog.Portal container={anchor}>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Popup
          ref={popup}
          initialFocus={popup}
          className={`${styles.popup} absolute inset-x-0 top-1.5 outline-none`}
        >
          <Dialog.Close
            render={<IconButton icon="reroll" aria-label="다시 뽑기 안내 닫기" />}
            className="shadow-[0_0_40px_#26beff33]"
          />
          <div className={styles.glow}>
            <Dialog.Title
              className={`${styles.title} text-center text-body-md-strong whitespace-nowrap`}
            >
              하루 한 번 다른 개운법을
              <br />
              뽑을 수 있어요
            </Dialog.Title>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
