'use client';

import { useDeleteMe, useLogout } from '@moun/api';
import { useQueryClient } from '@tanstack/react-query';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { Fragment, useRef } from 'react';

import { errorMessage } from '@/shared/components/client-boundary';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { clearFlowDraft } from '@/shared/stores/flow-draft';

export function AccountActionsContainer() {
  const queryClient = useQueryClient();
  const pushedDialog = useRef(false);
  const [dialog, setDialog] = useQueryState('dialog', parseAsStringLiteral(['logout', 'withdraw']));

  // 전체를 다시 불러와 Activity가 보존한 이전 계정 화면도 버린다.
  const leave = () => {
    clearFlowDraft();
    queryClient.clear();
    window.location.replace('/');
  };
  const logout = useLogout({ mutation: { onSuccess: leave } });
  const withdraw = useDeleteMe({ mutation: { onSuccess: leave } });
  const busy = logout.isPending || withdraw.isPending;

  function closeDialog() {
    // 직접 진입했거나 WebKit에서 닫기 이벤트가 중복되면 현재 주소만 정리한다.
    if (!pushedDialog.current) {
      void setDialog(null, { history: 'replace' });
      return;
    }
    pushedDialog.current = false;
    window.history.back();
  }

  const actions = [
    {
      kind: 'logout',
      label: '로그아웃',
      title: '로그아웃할까요?',
      description: '다시 로그인하면 쌓은 돌탑을 그대로 볼 수 있어요.',
      confirmLabel: '로그아웃',
      mutation: logout,
    },
    {
      kind: 'withdraw',
      label: '회원 탈퇴',
      title: '정말 탈퇴할까요?',
      description: '쌓은 돌탑과 기록이 모두 사라지고 되돌릴 수 없어요.',
      confirmLabel: '탈퇴하기',
      mutation: withdraw,
    },
  ] as const;

  return (
    <div className="flex justify-center gap-3 pt-2 text-body-sm font-normal text-label-alternative">
      {actions.map(({ kind, label, mutation, ...copy }, index) => (
        <Fragment key={kind}>
          {index > 0 && (
            <span aria-hidden className="text-label-assistive">
              ·
            </span>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              pushedDialog.current = true;
              mutation.reset();
              void setDialog(kind, { history: 'push' });
            }}
          >
            {label}
          </button>
          <ConfirmDialog
            {...copy}
            open={dialog === kind}
            onClose={closeDialog}
            destructive={kind === 'withdraw'}
            pending={busy}
            error={mutation.error ? errorMessage(mutation.error) : null}
            onConfirm={() => mutation.mutate()}
          />
        </Fragment>
      ))}
    </div>
  );
}
