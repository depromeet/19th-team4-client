import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { SocialLoginButton, type SocialProvider } from '@/shared/components/ui/social-login-button';

import { Examples, Example } from './examples';

const meta = { title: 'Components/Social Login' } satisfies Meta;
export default meta;

function SocialExample({ provider }: { provider: SocialProvider }) {
  const [loading, setLoading] = useState(false);
  return (
    <SocialLoginButton provider={provider} loading={loading} onClick={() => setLoading(true)} />
  );
}

const providers = [
  ['naver', 'Naver'],
  ['kakao', 'Kakao'],
  ['apple', 'Apple'],
] satisfies [SocialProvider, string][];

export const States: StoryObj = {
  render: () => (
    <Examples title="Social Login">
      {providers.flatMap(([provider, name]) => [
        <Example key={provider} label={`${name} / Default`}>
          <SocialExample provider={provider} />
        </Example>,
        <Example key={`${provider}-loading`} label={`${name} / Loading`}>
          <SocialLoginButton provider={provider} loading />
        </Example>,
      ])}
    </Examples>
  ),
};
