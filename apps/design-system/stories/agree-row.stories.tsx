import type { Meta, StoryObj } from '@storybook/react-vite';
import { AgreeRow } from '@/shared/components/ui/agree-row';
import { Icon } from '@/shared/components/ui/icon';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Agree Row' } satisfies Meta;
export default meta;

function PrivacyDetailLink() {
  return (
    <a
      href="./?path=/story/components-agree-row--privacy-detail"
      target="_top"
      aria-label="개인정보 수집·이용 상세 보기"
      className="rounded-12 focus-visible:outline-line-focus hover:bg-background-card -mr-3 grid size-11 shrink-0 cursor-pointer place-items-center focus-visible:outline-2 motion-safe:transition-colors"
    >
      <Icon name="chevron-right" size={20} />
    </a>
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Agree Row">
      <Example label="All / Checked">
        <AgreeRow label="전체 이용약관에 동의합니다." all defaultChecked />
      </Example>
      <Example label="All / Unchecked">
        <AgreeRow label="전체 이용약관에 동의합니다." all />
      </Example>
      <Example label="Item / Checked">
        <AgreeRow
          label="(필수) 개인정보 수집·이용에 동의합니다."
          defaultChecked
          detail={<PrivacyDetailLink />}
        />
      </Example>
      <Example label="Item / Unchecked">
        <AgreeRow label="(필수) 개인정보 수집·이용에 동의합니다." detail={<PrivacyDetailLink />} />
      </Example>
      <Example label="Item / No detail">
        <AgreeRow label="(선택) 마케팅 정보 수신에 동의합니다." />
      </Example>
    </Examples>
  ),
};

export const PrivacyDetail: StoryObj = {
  render: () => (
    <main className="mx-auto max-w-lg space-y-5">
      <header className="flex items-center gap-3">
        <a
          href="./?path=/story/components-agree-row--states"
          target="_top"
          aria-label="동의 항목으로 돌아가기"
          className="bg-background-card-strong focus-visible:outline-line-focus hover:bg-background-card grid size-11 shrink-0 cursor-pointer place-items-center rounded-full focus-visible:outline-2 motion-safe:transition-colors"
        >
          <Icon name="back" />
        </a>
        <h1 className="text-title-lg">개인정보 수집·이용</h1>
      </header>
      <p className="text-body-md text-label-alternative">
        상세 화면으로 이동하는 흐름을 보여주는 Storybook 예시입니다.
      </p>
    </main>
  ),
};
