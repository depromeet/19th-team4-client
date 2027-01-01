'use client';

import { useLogout } from '@moun/api';
import { useQueryClient } from '@tanstack/react-query';
import { parseAsStringLiteral, useQueryStates } from 'nuqs';
import { useEffect, useState } from 'react';

import { errorMessage } from '@/shared/components/client-boundary';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { clearFlowDraft } from '@/shared/stores/flow-draft';

export function AccountActionsContainer() {
  const queryClient = useQueryClient();
  const [{ dialog, withdrawalError }, setDialog] = useQueryStates({
    dialog: parseAsStringLiteral(['logout', 'withdraw']),
    withdrawalError: parseAsStringLiteral(['mismatch', 'failed']),
  });
  const [submitting, setSubmitting] = useState(false);
  const logout = useLogout({
    mutation: {
      onSuccess() {
        clearFlowDraft();
        queryClient.clear();
        window.location.replace('/');
      },
    },
  });
  const busy = logout.isPending || submitting;

  useEffect(() => {
    const reset = (event: PageTransitionEvent) => event.persisted && setSubmitting(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  function open(dialog: 'logout' | 'withdraw') {
    logout.reset();
    void setDialog({ dialog, withdrawalError: null }, { history: 'push' });
  }

  const close = () => void setDialog(null, { history: 'replace' });
  const errors = {
    mismatch: '가입할 때 사용한 카카오 계정과 달라요.',
    failed: '탈퇴에 실패했어요. 다시 시도해 주세요.',
  };

  return (
    <form
      className="flex justify-center gap-3 pt-2 text-body-sm font-normal text-label-alternative"
      id="withdrawal"
      method="post"
      action="/auth/withdrawal"
      onSubmit={() => {
        clearFlowDraft();
        setSubmitting(true);
      }}
    >
      <button type="button" disabled={busy} onClick={() => open('logout')}>
        로그아웃
      </button>
      <span aria-hidden className="text-label-assistive">
        ·
      </span>
      <button type="button" disabled={busy} onClick={() => open('withdraw')}>
        회원 탈퇴
      </button>

      <ConfirmDialog
        open={dialog === 'logout'}
        onClose={close}
        title="로그아웃할까요?"
        description="다시 로그인하면 쌓은 돌탑을 그대로 볼 수 있어요."
        confirmLabel="로그아웃"
        error={logout.error ? errorMessage(logout.error) : null}
        onConfirm={() => logout.mutate()}
        pending={logout.isPending}
      />
      <ConfirmDialog
        open={dialog === 'withdraw'}
        onClose={close}
        title="정말 탈퇴할까요?"
        description={
          '가입한 카카오 계정으로 다시 로그인하면\n탈퇴가 완료되고 모든 기록이 삭제돼요.\n삭제된 기록은 복구할 수 없어요.'
        }
        confirmLabel="탈퇴하기"
        error={withdrawalError && errors[withdrawalError]}
        form="withdrawal"
        pending={submitting}
        destructive
      />
    </form>
  );
}
