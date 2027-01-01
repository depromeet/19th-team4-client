import type { SVGProps } from 'react';

const paths = {
  back: 'm14.5 5-7 7 7 7',
  close: 'm6 6 12 12M18 6 6 18',
  check: 'm5 12 4.5 5L19 7',
  plus: 'M12 5v14M5 12h14',
  bell: 'M6 10a6 6 0 0 1 12 0c0 4 2 4.5 2 6H4c0-1.5 2-2 2-6Zm4 9h4',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-1a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v1',
  refresh: 'M19 7v4h-4m4 0a7 7 0 1 0 .1 3',
  'arrow-up': 'M12 19V5M6 11l6-6 6 6',
  stack:
    'M4 18c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Zm2-6c0-1.4 2.7-2.5 6-2.5s6 1.1 6 2.5-2.7 2.5-6 2.5-6-1.1-6-2.5Zm2-5.5C8 5.1 9.8 4 12 4s4 1.1 4 2.5S14.2 9 12 9 8 7.9 8 6.5Z',
  'chevron-right': 'm9 6 6 6-6 6',
  'chevron-down': 'm6 9 6 6 6-6',
  lock: 'M8 10V7a4 4 0 1 1 8 0v3M6 10h12v10H6Zm6 4v2',
  share: 'M12 14V3m-4 4 4-4 4 4M6 11H4v9h16v-9h-2',
  'exclamation-circle': 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-4v4m0 4h.01',
  download: 'M12 4v10.5m-4.25-4.25L12 14.5l4.25-4.25M3 16v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2',
  edit: 'm13.7 7 3.3 3.3M4.5 19.5l1.1-4.4 9.9-9.9a2.3 2.3 0 0 1 3.3 3.3l-9.9 9.9-4.4 1.1Z',
  more: 'M5.5 12h.01M12 12h.01M18.5 12h.01',
};

export type IconName = keyof typeof paths;
type IconSize = 18 | 20 | 24;

const strokeWidths: Record<IconSize, number> = { 18: 2, 20: 2.4, 24: 2.5 };

export function Icon({
  name,
  size = 24,
  ...props
}: Omit<SVGProps<SVGSVGElement>, 'name'> & { name: IconName; size?: IconSize }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      {...props}
    >
      <path
        d={paths[name]}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidths[size]}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
