'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';

import { cn } from '@/shared/utils/cn';

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  /** 왼쪽 버튼 (기본 "취소", 누르면 닫는다) */
  cancelLabel?: string;
  /** 왼쪽 버튼을 눌렀을 때 (기본은 onClose) */
  onCancel?: () => void;
  pending: boolean;
  error: string | null;
  destructive?: boolean;
  alert?: boolean;
} & ({ onConfirm: () => void; form?: never } | { form: string; onConfirm?: never });

// 처리 중에 닫으면 요청 결과를 보여줄 수 없다.
export function ConfirmDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel,
  onConfirm,
  form,
  cancelLabel = '취소',
  onCancel,
  pending,
  error,
  destructive = false,
  alert = false,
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
        <AlertDialog.Popup className="fixed top-1/2 left-1/2 flex w-[calc(100%-3rem)] max-w-80.5 -translate-x-1/2 -translate-y-1/2 flex-col gap-2 rounded-20 bg-background-raised px-5 pt-7 pb-5 text-center text-label-strong transition-[scale,opacity] duration-150 outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none">
          <AlertDialog.Title className="text-title-md">{title}</AlertDialog.Title>
          <AlertDialog.Description className="text-body-md whitespace-pre-line text-label-alternative">
            {description}
          </AlertDialog.Description>
          {error && (
            <p role="alert" className="text-body-md text-status-negative">
              {error}
            </p>
          )}
          <div className={cn('mt-4 grid gap-2', !alert && 'grid-cols-2')}>
            {!alert && (
              <AlertDialog.Close
                disabled={pending}
                onClick={onCancel}
                className="h-12 cursor-pointer rounded-14 bg-background-card-strong text-title-sm text-label-alternative focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus active:bg-background-card disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-not-allowed motion-safe:transition-colors"
              >
                {cancelLabel}
              </AlertDialog.Close>
            )}
            <button
              type={form ? 'submit' : 'button'}
              form={form}
              disabled={pending}
              aria-busy={pending || undefined}
              onClick={onConfirm}
              className={cn(
                'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
                'h-12 rounded-14 text-title-sm text-label-inverse active:opacity-80 disabled:opacity-40 motion-safe:transition-opacity',
                destructive ? 'bg-status-negative' : 'bg-button-normal',
              )}
            >
              {confirmLabel}
            </button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
