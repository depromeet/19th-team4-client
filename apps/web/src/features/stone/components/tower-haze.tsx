import { cn } from '@/shared/utils/cn';

import styles from '../containers/stone-screen.module.css';

/** 돌탑 뒤 블루 헤이즈 (Figma tower haze 300×380, 12%. 라이트의 옅은 색은 accent-glow 토큰이 맡는다) */
export function TowerHaze({ mode }: { mode: 'tower' | 'stacking' }) {
  return (
    <span
      aria-hidden
      className={cn(
        styles.haze,
        'pointer-events-none absolute left-1/2 -z-10 h-95 w-75 -translate-x-1/2 rounded-full bg-accent-glow opacity-12 blur-[35px]',
        mode === 'stacking'
          ? 'bottom-[170px]'
          : 'bottom-[calc(max(0px,var(--tower-bottom)-78px)+81px)]',
      )}
    />
  );
}
