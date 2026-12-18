import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ListOption, ListOptionLink } from '@/shared/components/ui/list-option';

import { Icon } from '@/shared/components/ui/icon';
import { TextArea } from '@/shared/components/ui/text-area';

import { Examples, Example } from './examples';

const meta = { title: 'Components/List Option' } satisfies Meta;
export default meta;

function WishOption({ initial = false }: { initial?: boolean }) {
  const [selected, setSelected] = useState(initial);
  return (
    <ListOption selected={selected} onClick={() => setSelected(!selected)}>
      {initial ? '상반기 안에 원하는 회사 최종 합격하기' : '3월 전에 서류 합격 3곳 받기'}
    </ListOption>
  );
}
export const States: StoryObj = {
  render: () => (
    <Examples title="List Option">
      <Example label="Default">
        <WishOption />
      </Example>
      <Example label="Selected">
        <WishOption initial />
      </Example>
      <Example label="Input">
        <ListOptionLink href="./?path=/story/components-list-option--direct-entry" target="_top">
          직접 입력하기
        </ListOptionLink>
      </Example>
    </Examples>
  ),
};

export const DirectEntry: StoryObj = {
  render: () => (
    <main className="mx-auto max-w-lg space-y-5">
      <header className="flex items-center gap-3">
        <a
          href="./?path=/story/components-list-option--states"
          target="_top"
          aria-label="소원 선택으로 돌아가기"
          className="bg-background-card-strong focus-visible:outline-line-focus grid size-11 shrink-0 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed aria-disabled:cursor-not-allowed"
        >
          <Icon name="back" />
        </a>
        <h1 className="text-title-lg">소원 직접 입력</h1>
      </header>
      <TextArea aria-label="직접 입력할 소원" placeholder="이루고 싶은 소원을 적어주세요." />
    </main>
  ),
};
