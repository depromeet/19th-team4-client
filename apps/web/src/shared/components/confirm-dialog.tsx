'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';

import { cn } from '@/shared/utils/cn';

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  pending: boolean;
  error: string | null;
  destructive?: boolean;
};

/** 확인 창 (Figma `Dialog`: Confirm, Destructive). 처리 중에는 닫히지 않는다. */
export function ConfirmDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel,
  onConfirm,
  pending,
  error,
  destructive = false,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next && !pending) onClose();
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 bg-background-dim transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <AlertDialog.Popup className="fixed top-1/2 left-1/2 flex w-[calc(100%-3rem)] max-w-80 -translate-x-1/2 -translate-y-1/2 flex-col gap-2 rounded-20 bg-surface-elevated px-5 pt-7 pb-5 text-label-strong transition-[scale,opacity] duration-150 outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none">
          <AlertDialog.Title className="text-title-md">{title}</AlertDialog.Title>
          <AlertDialog.Description className="text-body-md whitespace-pre-line text-label-alternative">
            {description}
          </AlertDialog.Description>
          {error && (
            <p role="alert" className="text-body-md text-status-negative">
              {error}
            </p>
          )}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <AlertDialog.Close
              disabled={pending}
              className="h-12 rounded-[14px] bg-surface-card-strong text-title-sm text-label-alternative disabled:opacity-40"
            >
              취소
            </AlertDialog.Close>
            <button
              type="button"
              disabled={pending}
              onClick={onConfirm}
              className={cn(
                'h-12 rounded-[14px] text-title-sm text-label-inverse disabled:opacity-40',
                destructive ? 'bg-status-negative' : 'bg-primary-normal',
              )}
            >
              {pending ? '처리하는 중…' : confirmLabel}
            </button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
