/** 돌탑 뒤 블루 헤이즈 (Figma tower haze: 홈 300×360, 돌 쌓기 300×380) */
export function TowerHaze({ mode }: { mode: 'tower' | 'stacking' }) {
  const stacking = mode === 'stacking';
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute left-1/2 -z-10 w-75 -translate-x-1/2 rounded-full bg-accent-normal blur-[35px] ${stacking ? 'bottom-[170px] h-95 opacity-6' : 'bottom-[calc(max(0px,var(--tower-bottom)-78px)+70px)] h-90 opacity-12 [@media(prefers-color-scheme:light)]:opacity-4'}`}
    />
  );
}
