import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Toast } from '@/shared/components/ui/toast';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Toast' } satisfies Meta;
export default meta;

export const States: StoryObj = {
  render: () => (
    <Examples title="Toast">
      <Example label="Default">
        <Toast>알림 시간은 설정에서 바꿀 수 있어요</Toast>
      </Example>
      <Example label="Error">
        <Toast variant="error">잠시 후 다시 시도해주세요</Toast>
      </Example>
      <Example label="Success">
        <Toast variant="success">오늘의 돌을 쌓았어요</Toast>
      </Example>
      <Example label="Offline">
        <Toast variant="offline">인터넷 연결을 확인해주세요</Toast>
      </Example>
    </Examples>
  ),
};

function ToastPreview() {
  const [open, setOpen] = useState(false);
  return (
    <Examples title="Toast">
      <Example label="Success">
        <Button onClick={() => setOpen(!open)}>{open ? '토스트 숨기기' : '토스트 표시'}</Button>
        {open && <Toast variant="success">오늘의 돌을 쌓았어요</Toast>}
      </Example>
    </Examples>
  );
}

export const Preview: StoryObj = { render: () => <ToastPreview /> };
