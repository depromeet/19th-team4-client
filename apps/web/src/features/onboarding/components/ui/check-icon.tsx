/** 24px 원형 체크 아이콘 (Figma `Check` checked=true/false) */
export function CheckIcon({ checked }: { checked: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- 정적 SVG 아이콘
    <img
      src={checked ? '/images/onboarding/check-on.svg' : '/images/onboarding/check-off.svg'}
      alt=""
      aria-hidden
      width={24}
      height={24}
      className="size-6 shrink-0"
    />
  );
}
