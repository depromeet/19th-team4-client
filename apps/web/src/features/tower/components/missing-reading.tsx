import Link from 'next/link';

import { StateMessage } from '@/shared/components/state-message';

/** 소원 추천에 쓸 사주 분석이 없을 때(바로 들어온 경우) 분석부터 하도록 안내한다. */
export function MissingReading() {
  return (
    <StateMessage
      title="사주 분석이 필요해요"
      description="사주를 먼저 읽어야 소원을 추천해 드릴 수 있어요."
      action={
        <Link href="/" className="text-body-md-strong text-accent-normal underline">
          처음으로
        </Link>
      }
    />
  );
}
