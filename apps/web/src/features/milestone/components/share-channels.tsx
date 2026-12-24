import type { ReactNode } from 'react';

import { Icon } from '@/shared/components/ui/icon';
import { cn } from '@/shared/utils/cn';

export type ShareChannel = 'save' | 'kakao' | 'instagram' | 'x' | 'message' | 'more';

const CHANNELS: { channel: ShareChannel; label: string; className: string; icon: ReactNode }[] = [
  {
    channel: 'save',
    label: '저장',
    className: 'bg-background-card-strong text-label-strong',
    icon: <Icon name="download" />,
  },
  {
    channel: 'kakao',
    label: '카카오톡',
    className: 'bg-brand-kakao text-static-black',
    icon: <Bubble />,
  },
  {
    channel: 'instagram',
    label: '인스타그램',
    className: 'bg-[linear-gradient(45deg,#f9a33a,#e1306c_50%,#7b3fd0)] text-static-white',
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden>
        <rect
          x="4"
          y="4"
          width="24"
          height="24"
          rx="7.33"
          stroke="currentColor"
          strokeWidth="2.67"
        />
        <circle cx="16" cy="16" r="5.6" stroke="currentColor" strokeWidth="2.67" />
        <circle cx="22.67" cy="9.33" r="1.6" fill="currentColor" />
      </svg>
    ),
  },
  {
    channel: 'x',
    label: 'X',
    className: 'bg-common-black text-static-white',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
        <path
          fill="currentColor"
          d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.6l5.24 6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3Z"
        />
      </svg>
    ),
  },
  {
    channel: 'message',
    label: '메시지',
    className: 'bg-status-positive text-static-white',
    icon: <Bubble />,
  },
  {
    channel: 'more',
    label: '더보기',
    className: 'bg-background-card-strong text-label-strong',
    icon: <Icon name="more" />,
  },
];

/** 공유 시트 아래 채널 목록 (가로 스크롤) */
export function ShareChannels({
  onChannel,
  channels,
  busy,
}: {
  onChannel?: (channel: ShareChannel) => void;
  channels?: readonly ShareChannel[];
  busy?: ShareChannel | null;
}) {
  return (
    <ul
      aria-label="공유할 곳"
      className="flex [scrollbar-width:none] gap-[13px] overflow-x-auto px-7"
    >
      {CHANNELS.map(({ channel, label, className, icon }) => (
        <li key={channel} className="shrink-0">
          <button
            type="button"
            disabled={!onChannel || (channels && !channels.includes(channel))}
            aria-busy={busy === channel || undefined}
            onClick={() => !busy && onChannel?.(channel)}
            className="flex w-18 flex-col items-center gap-2 disabled:opacity-40"
          >
            <span
              className={cn('flex size-14 items-center justify-center rounded-full', className)}
            >
              {icon}
            </span>
            <span className="text-caption text-label-strong opacity-80">{label}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Bubble() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
      <path
        fill="currentColor"
        transform="translate(2.67 5.33)"
        d="M13.33 0C6 0 0 4.67 0 10.4c0 3.73 2.53 6.93 6.27 8.8L5.07 24l5.6-3.73c.8.13 1.73.13 2.66.13 7.34 0 13.34-4.67 13.34-10.27C26.67 4.53 20.67 0 13.33 0Z"
      />
    </svg>
  );
}
