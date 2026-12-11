import type { Meta, StoryObj } from '@storybook/react-vite';

import { useState } from 'react';

import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { Button } from '@/shared/components/ui/button';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Dialog' } satisfies Meta;
export default meta;

const variants = {
  confirm: [
    '개운법을 다시 뽑을까요?',
    '오늘 다시 뽑기는 1회만 가능해요.\n기존 개운법은 사라져요.',
    '다시 뽑기',
  ],
  alert: [
    '분석에 실패했어요',
    '입력한 정보는 그대로 남아 있어요.\n잠시 후 다시 시도해주세요.',
    '확인',
  ],
  destructive: [
    '정말 탈퇴하시겠어요?',
    '쌓은 돌 48개와 기록이 모두 삭제되고\n되돌릴 수 없어요.',
    '탈퇴하기',
  ],
} as const;

function DialogExample({
  variant,
  initial = false,
}: {
  variant: keyof typeof variants;
  initial?: boolean;
}) {
  const [open, setOpen] = useState(initial);
  const [title, description, confirmLabel] = variants[variant];
  return (
    <>
      <Button onClick={() => setOpen(true)}>{title}</Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        description={description}
        confirmLabel={confirmLabel}
        onConfirm={() => setOpen(false)}
        pending={false}
        error={null}
        alert={variant === 'alert'}
        destructive={variant === 'destructive'}
      />
    </>
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Dialog">
      <Example label="Confirm">
        <DialogExample variant="confirm" />
      </Example>
      <Example label="Alert">
        <DialogExample variant="alert" />
      </Example>
      <Example label="Destructive">
        <DialogExample variant="destructive" />
      </Example>
    </Examples>
  ),
};

export const Confirm: StoryObj = { render: () => <DialogExample variant="confirm" initial /> };
export const Alert: StoryObj = { render: () => <DialogExample variant="alert" initial /> };
export const Destructive: StoryObj = {
  render: () => <DialogExample variant="destructive" initial />,
};
