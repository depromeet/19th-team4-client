'use client';

import { useGetOnboardingStatus } from '@moun/api/server';
import * as m from 'motion/react-m';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { StateMessage } from '@/shared/components/state-message';
import { riseIn } from '@/shared/utils/motion';
import {
  resolveNotifications,
  updateFlowDraft,
  useFlowDraft,
  wishFor,
} from '@/shared/stores/flow-draft';

import { NotificationGuide } from '../components/notification-guide';
import { type TowerSearchParams, useSajuRequestKey, wishHref } from '../hooks/use-saju-request-key';

export function NotifyContainer({
  searchParams,
  loginActions,
}: {
  searchParams: TowerSearchParams;
  loginActions: ReactNode;
}) {
  const requestKey = useSajuRequestKey(searchParams);
  const wish = useFlowDraft((draft) => wishFor(draft, requestKey));
  const notifications = useFlowDraft(resolveNotifications);
  const concernCategory = useFlowDraft((draft) => draft.concernCategory);
  const onboarding = useGetOnboardingStatus({ query: { enabled: !!wish, retry: false } });
  if (!wish) {
    return (
      <StateMessage
        title="소원을 먼저 골라 주세요"
        action={
          <Link
            href={wishHref(requestKey)}
            className="text-body-md-strong text-accent-normal underline"
          >
            소원 고르러 가기
          </Link>
        }
      />
    );
  }
  return (
    <>
      <m.div {...riseIn(0)} className="mt-3">
        <NotificationGuide
          concernCategory={concernCategory}
          value={notifications}
          onChange={(value) => updateFlowDraft({ notifications: value })}
        />
      </m.div>
      {onboarding.isPending ? null : onboarding.data?.data ? (
        <m.div {...riseIn(1)} className="mt-auto pt-8 pb-2">
          <Link
            href="/towers/new/complete"
            className="flex h-14 items-center justify-center rounded-16 bg-button-normal text-title-sm text-label-inverse active:bg-button-pressed"
          >
            계속하기
          </Link>
        </m.div>
      ) : (
        loginActions
      )}
    </>
  );
}
