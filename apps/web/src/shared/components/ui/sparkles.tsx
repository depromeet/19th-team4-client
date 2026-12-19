import * as m from 'motion/react-m';

import { EASE_OUT } from '@/shared/utils/motion';

/** Figma 402×280 `image` 영역(26 `360:2493`, 06 `360:2751`) 기준 반짝이 위치(%)와 크기(px) */
const SPARKLES: readonly { left: number; top: number; size: number; opacity?: number }[] = [
  { left: 19.4, top: 21.8, size: 14 },
  { left: 79.1, top: 29.6, size: 10 },
  { left: 82.1, top: 73.2, size: 16 },
  { left: 17.4, top: 73.2, size: 9 },
];

type SparklesProps = {
  /** pulse: 함께 깜빡임 (로딩 중) · entrance: 하나씩 나타난 뒤 제각각 한 번 반짝이고 멈춤 */
  motion?: 'pulse' | 'entrance';
  /** 화면마다 다른 배치 (기본: 원석 주위) */
  items?: typeof SPARKLES;
};

/** 원석 주위에 흩어진 반짝이. 부모가 위치 기준(relative)이어야 한다. */
export function Sparkles({ motion = 'pulse', items = SPARKLES }: SparklesProps) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {items.map(({ left, top, size, opacity }, index) => {
        const position = { left: `${left}%`, top: `${top}%` };
        const image = (
          <span
            className="block bg-label-system"
            style={{
              width: size,
              height: size,
              opacity,
              mask: 'url(/images/icons/sparkle.svg) center / contain no-repeat',
            }}
          />
        );

        if (motion === 'pulse') {
          return (
            <span key={index} className="absolute motion-safe:animate-pulse" style={position}>
              {image}
            </span>
          );
        }
        return (
          <m.span
            key={index}
            initial={{ opacity: 0, scale: 0.2 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.42, ease: EASE_OUT, delay: 0.72 + index * 0.09 }}
            className="absolute"
            style={position}
          >
            <m.span
              animate={{ opacity: [1, 0.35, 1], scale: [1, 0.7, 1] }}
              transition={{
                duration: 2.4 + index * 0.4,
                ease: 'easeInOut',
                delay: 1.4 + index * 0.3,
              }}
              className="block"
            >
              {image}
            </m.span>
          </m.span>
        );
      })}
    </div>
  );
}
