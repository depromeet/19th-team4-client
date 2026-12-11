/**
 * 정보 입력 화면 상단 이미지 영역 (Figma `image` · 사주 입력 이미지 영역, 402×218).
 * 흐린 원석(162×139.91)을 가로 가운데·위에서 39px 에 둔다.
 * 원석·헤이즈 이미지는 블러 번짐 여백을 포함하므로 원석 프레임 밖으로 넘친다.
 */
export function OnboardingHero() {
  return (
    <div aria-hidden className="pointer-events-none relative h-[218px] shrink-0 select-none">
      <div className="absolute top-[39px] left-1/2 h-[139.91px] w-[162px] -translate-x-1/2">
        {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG 헤이즈 */}
        <img
          src="/images/onboarding/haze.svg"
          alt=""
          className="absolute max-w-none"
          style={{ left: -32.4, top: -34.62, width: 226.8, height: 209.13 }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- 정적 원석 이미지 */}
        <img
          src="/images/onboarding/gem.png"
          alt=""
          className="absolute max-w-none opacity-40"
          style={{ left: -25.04, top: -32.05, width: 212.573, height: 204.013 }}
        />
      </div>
    </div>
  );
}
