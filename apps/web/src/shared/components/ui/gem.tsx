import { cn } from '@/shared/utils/cn';

type GemProps = {
  /** 렌더링 폭(px 또는 CSS 길이). 높이는 디자인 비율(200:172.7)로 맞춘다 */
  width?: number | string;
  tone?: 'default' | 'dim';
  className?: string;
};

// 글로우가 프레임 밖으로 번지므로 overflow를 자르지 않는다.
export function Gem({ width = 200, tone = 'default', className }: GemProps) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none relative shrink-0 select-none motion-safe:transition-[opacity,filter] motion-safe:duration-200',
        tone === 'dim' && 'opacity-65 saturate-50',
        className,
      )}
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
