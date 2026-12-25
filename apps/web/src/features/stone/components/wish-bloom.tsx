import { cn } from '@/shared/utils/cn';

import styles from './foundation-screen.module.css';

/** 소원 확인과 주춧돌 화면의 배경빛 (Figma intro overlay). 화면 전체를 덮는다. */
export function WishBloom({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(styles.bloom, 'pointer-events-none fixed inset-0 -z-1', className)}
    />
  );
}
