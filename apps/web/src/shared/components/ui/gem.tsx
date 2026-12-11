import { cn } from '@/shared/utils/cn';

type GemProps = {
  /** 렌더링 폭(px 또는 CSS 길이). 높이는 디자인 비율(200:172.7)로 맞춘다 */
  width?: number | string;
  className?: string;
};

/**
 * 빛나는 원석 일러스트 (Figma `원석`).
 * 뒤쪽 글로우는 원석 영역 밖으로 번지므로 overflow 를 자르지 않는다.
 * 위치값은 Figma 200×172.7 프레임 기준 비율이다.
 */
export function Gem({ width = 200, className }: GemProps) {
  return (
    <div
      aria-hidden
      className={cn('pointer-events-none relative shrink-0 select-none', className)}
      style={{ width, aspectRatio: '200 / 172.727' }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG 글로우 */}
      <img
        src="/images/gem/glow.svg"
        alt=""
        className="absolute max-w-none"
        style={{ left: '-13.636%', top: '-15.789%', width: '127.273%', height: '131.579%' }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- 정적 원석 이미지 */}
      <img
        src="/images/gem/gem.webp"
        alt=""
        className="absolute max-w-none"
        style={{ left: '9.091%', top: '5.222%', width: '81.818%', height: '89.557%' }}
      />
    </div>
  );
}
