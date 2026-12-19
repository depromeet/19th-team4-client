import { cn } from '@/shared/utils/cn';

import styles from '../containers/stone-screen.module.css';

/** 돌탑 뒤 블루 헤이즈 (Figma tower haze 12%: 31 홈은 300×360, 34 완료 후 홈과 33 돌 쌓기는 300×380) */
export function TowerHaze({ mode }: { mode: 'tower' | 'completed' | 'stacking' }) {
  return (
    <span
      aria-hidden
      className={cn(
        styles.haze,
        'pointer-events-none absolute left-1/2 -z-10 w-75 -translate-x-1/2 rounded-full bg-accent-normal opacity-12 blur-[35px]',
        mode === 'stacking'
          ? 'bottom-[170px]'
          : 'bottom-[calc(max(0px,var(--tower-bottom)-78px)+70px)]',
        mode === 'tower' ? 'h-90' : 'h-95',
      )}
    />
  );
}
