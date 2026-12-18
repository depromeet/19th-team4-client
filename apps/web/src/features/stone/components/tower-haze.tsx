export function TowerHaze({ mode }: { mode: 'tower' | 'stacking' }) {
  const stacking = mode === 'stacking';
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Figma에서 내보낸 원본 블러 레이어
    <img
      src={stacking ? '/images/stone/tower-haze-stacking.svg' : '/images/stone/tower-haze-home.svg'}
      alt=""
      aria-hidden="true"
      width={440}
      height={stacking ? 520 : 500}
      className={`pointer-events-none absolute left-1/2 -z-10 max-w-none -translate-x-1/2 ${stacking ? 'bottom-[100px] opacity-60' : 'bottom-[max(0px,var(--tower-bottom)-78px)]'}`}
    />
  );
}
