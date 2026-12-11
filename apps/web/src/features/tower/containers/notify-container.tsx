'use client';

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
import { type TowerSearchParams, useReadingId, wishHref } from '../hooks/use-reading-id';

export function NotifyContainer({
  searchParams,
  loginActions,
}: {
  searchParams: TowerSearchParams;
  loginActions: ReactNode;
}) {
  const readingId = useReadingId(searchParams);
  const wish = useFlowDraft((draft) => (readingId ? wishFor(draft, readingId) : undefined));
  const notifications = useFlowDraft(resolveNotifications);
  if (!wish) {
    return (
      <StateMessage
        title="소원을 먼저 골라 주세요"
        action={
          <Link
            href={wishHref(readingId)}
            className="text-body-md-strong text-accent-cyan underline"
          >
            소원 고르러 가기
          </Link>
        }
      />
    );
  }
  return (
    <>
      <m.div {...riseIn(0)} className="mt-5">
        <NotificationGuide
          value={notifications}
          onChange={(value) => updateFlowDraft({ notifications: value })}
        />
      </m.div>
      <m.div {...riseIn(1)} className="mt-auto pt-8 pb-2">
        {loginActions}
      </m.div>
    </>
  );
}
