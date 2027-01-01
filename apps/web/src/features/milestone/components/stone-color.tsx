import type { StoneResponse } from '@moun/api/server';
import type { CSSProperties, Ref } from 'react';

import { stoneFallbackSrc, stoneRemoteSrc } from '@/shared/components/ui/tower-stone';
import { cn } from '@/shared/utils/cn';

/**
 * 내 돌 색 배경. 맨 위 돌 5개를 줄마다 크게 깐다(1·3·5번째 x -49%, 2·4번째 -21%).
 * 흐림과 덮개는 쓰는 쪽에서 얹는다.
 */
export function StoneColor({
  stones,
  className,
  style,
  ref,
}: {
  /** 맨 위 돌부터 */
  stones: readonly Pick<StoneResponse, 'id' | 'type' | 'assetUrl'>[];
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}) {
  const top = stones.slice(0, 5);
  return (
    <div
      ref={ref}
      aria-hidden
      className={cn('pointer-events-none absolute inset-0', className)}
      style={style}
    >
      {top.map((stone, index) => (
        // eslint-disable-next-line @next/next/no-img-element -- 흐리게 깔 배경이라 최적화가 필요 없다.
        <img
          key={stone.id}
          src={stoneRemoteSrc(stone) ?? stoneFallbackSrc(stone)}
          alt=""
          draggable={false}
          className="absolute w-[170%] max-w-none object-cover"
          style={{
            height: `${200 / top.length}%`,
            top: `${(100 / top.length) * (index - 0.5)}%`,
            left: index % 2 ? '-21%' : '-49%',
          }}
        />
      ))}
    </div>
  );
}
