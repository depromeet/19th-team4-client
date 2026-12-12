import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { IconButton } from '@/shared/components/ui/icon-button';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Top Bar' } satisfies Meta;
export default meta;

function TopBarStates() {
  const [action, setAction] = useState('');
  const back = <IconButton icon="back" aria-label="뒤로" onClick={() => setAction('뒤로')} />;
  return (
    <Examples title="Top Bar">
      <Example label="Sub">
        <ScreenHeader left={back} />
      </Example>
      <Example label="Title">
        <ScreenHeader left={back} right={<div aria-hidden className="size-11" />}>
          <p className="text-title-md truncate text-center">올해 안에 취뽀하기</p>
        </ScreenHeader>
      </Example>
      <Example label="Main">
        <ScreenHeader
          right={
            <div className="-mr-2 flex gap-1">
              <IconButton
                icon="bell"
                aria-label="알림"
                className="size-10 bg-transparent"
                onClick={() => setAction('알림')}
              />
              <IconButton
                icon="mypage"
                aria-label="마이페이지"
                className="size-10 bg-transparent"
                onClick={() => setAction('마이페이지')}
              />
            </div>
          }
        >
          <div className="-ml-2.5 flex min-w-0 items-baseline gap-1.5">
            <p className="text-title-md truncate">올해 안에 취뽀하기</p>
            <p className="text-body-lg text-label-assistive shrink-0">12일째</p>
          </div>
        </ScreenHeader>
      </Example>
      <Example label="Close">
        <ScreenHeader
          right={<IconButton icon="close" aria-label="닫기" onClick={() => setAction('닫기')} />}
        />
      </Example>
      <p className="text-caption text-label-alternative min-h-4" role="status">
        {action && `${action} 동작 선택됨`}
      </p>
    </Examples>
  );
}

export const States: StoryObj = { render: () => <TopBarStates /> };
