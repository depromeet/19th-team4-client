import Image from 'next/image';

import sparkle from '../assets/sparkle.svg';

/** Figma 402px 프레임 기준 반짝이 위치(%)와 크기(px) */
const SPARKLES = [
  { left: 19.4, top: 0, size: 14 },
  { left: 79.1, top: 8, size: 10 },
  { left: 82.1, top: 62, size: 16 },
  { left: 17.4, top: 62, size: 9 },
] as const;

/** 원석 주위에 흩어진 반짝이. 부모가 위치 기준(relative)이어야 한다. */
export function Sparkles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {SPARKLES.map(({ left, top, size }) => (
        <Image
          key={`${left}-${top}`}
          src={sparkle}
          alt=""
          width={size}
          height={size}
          className="absolute animate-pulse motion-reduce:animate-none"
          style={{ left: `${left}%`, top: `${top}%` }}
        />
      ))}
    </div>
  );
}
