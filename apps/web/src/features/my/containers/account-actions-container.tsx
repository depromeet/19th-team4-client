'use client';

import { useLogout } from '@moun/api';
import { useDeleteMe, useGetMyPage } from '@moun/api/server';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { Fragment, useEffect } from 'react';

import { errorMessage } from '@/shared/components/client-boundary';
import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { clearFlowDraft } from '@/shared/stores/flow-draft';

export function AccountActionsContainer() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [dialog, setDialog] = useQueryState('dialog', parseAsStringLiteral(['logout', 'withdraw']));

  // 전체를 다시 불러와 Activity가 보존한 이전 계정 화면도 버린다.
  const leave = () => {
    clearFlowDraft();
    queryClient.clear();
    window.location.replace('/');
  };
  const logout = useLogout({ mutation: { onSuccess: leave } });
  const profile = useGetMyPage({ query: { enabled: dialog === 'withdraw', staleTime: 0 } });
  const withdraw = useDeleteMe({
    mutation: {
      onSuccess: leave,
      onError: (error) => {
        if (error.status === 401) {
          queryClient.clear();
          router.replace('/terms/withdrawal');
        }
      },
    },
  });

  useEffect(() => {
    if (dialog === 'withdraw' && profile.error?.status === 401) router.replace('/terms/withdrawal');
  }, [dialog, profile.error, router]);
  const checking = dialog === 'withdraw' && (profile.isPending || profile.isFetching);
  const busy = logout.isPending || withdraw.isPending || checking;

  if (dialog === 'withdraw' && profile.isError && profile.error.status !== 401)
    return (
      <button type="button" onClick={() => void profile.refetch()}>
        로그인 상태 다시 확인하기
      </button>
    );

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
              mutation.reset();
              void setDialog(kind, { history: 'push' });
            }}
          >
            {label}
          </button>
          <ConfirmDialog
            {...copy}
            open={dialog === kind && (kind !== 'withdraw' || (profile.isSuccess && !checking))}
            // WebKit에서 닫기 이벤트가 두 번 와도 뒤로 가기를 두 번 하지 않는다.
            onClose={() => void setDialog(null, { history: 'replace' })}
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
